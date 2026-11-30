'use strict';

const assert = require('assert');
const { observeDropRaceEvidence, mergeDropRaceEvidence, dropRaceKnownTarget,
  dropRaceBaselineBeforeKill, mergeDropRaceObservations, createDropRaceEventDeduplicator,
  MAX_ACTORS, MAX_SAMPLES } = require('./drop-race-evidence');
const { observeDropRaceLifecycles, consumeDropRaceLifecycles,
  createBrowserlessDecisionAdapter } = require('./decision-adapter');
const { sanitizeDropRaceLifecycle } = require('./drop-race-observability');

function runDropRaceEvidenceSelfTest() {
  const passed = [];
  const check = (name, fn) => { fn(); passed.push(name); };
  const at = Date.UTC(2026, 10, 30, 0);
  const self = (drop = 100) => ({ userId: 'self', authority: 'realtime', dropKnown: true,
    drop, hp: 100, x: 0, y: 0 });
  const target = (drop = 96) => ({ userId: 'target', authority: 'realtime', dropKnown: true,
    drop, dropAuthority: 'snapshot', hp: 12, x: 100, y: 0 });
  const input = (tick, drop = 100, targets = [target()]) => ({ nowMs: at + tick * 50,
    tick, self: self(drop), visibleTargets: targets });
  const settlement = { targetId: 'target', x: 100, y: 0, active: true, phase: 'drop-pending',
    targetDrop: null, targetDropKnown: false, startedAt: at + 2000, confirmedAt: at + 2000,
    confirmedEvidenceTick: 35, matchedCoinAmount: null, matchedCoinObservedAtMs: 0 };
  const key = 'evidence:target:tick:35';
  let history = observeDropRaceEvidence(null, input(20), 'epoch');
  history = observeDropRaceEvidence(history, input(30), 'epoch');
  history = observeDropRaceEvidence(history, input(40, 148, []), 'epoch');
  check('pre-kill self baseline precedes an already received reward', () => {
    const b = dropRaceBaselineBeforeKill(history, self(148), [], settlement, at + 2000);
    assert.equal(b.selfDrop, 100); assert.equal(b.selfObservation.tick, 30);
    assert.equal(b.selfDropAuthority, 'realtime');
  });
  check('known target amount survives unknown missing target metadata', () => {
    assert.equal(dropRaceKnownTarget(history, 'target', at + 2000).drop, 96);
    assert.equal(dropRaceKnownTarget(history, 'target', at + 2000).authority, 'snapshot');
  });
  check('legacy settlement amount remains known when targetKnown was not stored', () => {
    const { targetDropKnown: _targetDropKnown, ...legacyBase } = settlement;
    const legacy = { ...legacyBase, targetDrop: 460 };
    assert.equal(legacy.targetDrop, 460); assert.equal(legacy.targetDropKnown, undefined);
  });
  check('stale target metadata expires', () => {
    assert.equal(dropRaceKnownTarget(history, 'target', at + 20000), null);
  });
  check('old input does not roll observation memory back', () => {
    const copy = JSON.stringify(history);
    observeDropRaceEvidence(history, input(21, 2), 'epoch');
    assert.equal(JSON.stringify(history), copy);
  });
  check('epoch changes clear old amounts and terminal identities', () => {
    const next = observeDropRaceEvidence(history, input(1, 7, []), 'new-epoch');
    assert.equal(next.targets.target, undefined); assert.equal(next.actors.self[0].drop, 7);
  });
  check('unknown Drop never becomes a zero baseline', () => {
    const unknown = { ...self(), dropKnown: false, drop: 0 };
    const b = dropRaceBaselineBeforeKill({}, unknown, [], settlement, at);
    assert.equal(b.selfDrop, null);
  });
  check('actor count and changing-value history remain bounded', () => {
    let bounded = {};
    const targets = Array.from({ length: 80 }, (_, i) => ({ ...target(i), userId: String(i) }));
    for (let tick = 1; tick <= 80; tick++) bounded = observeDropRaceEvidence(bounded, input(tick, tick, targets), 'bounded');
    assert(Object.keys(bounded.actors).length <= MAX_ACTORS);
    assert(bounded.actors.self.length <= MAX_SAMPLES);
  });
  check('a sample after a long observation gap cannot stand in for pre-kill evidence', () => {
    const fresh = observeDropRaceEvidence(JSON.parse(JSON.stringify(history)), input(1000, 148, []), 'epoch');
    const b = dropRaceBaselineBeforeKill(fresh, self(148), [], { ...settlement, confirmedEvidenceTick: 990 }, at + 50000);
    assert.equal(b.selfObservation.source, 'settlement-open-observation');
  });
  check('stale Worker evidence merges without deleting terminal tombstones', () => {
    const merged = mergeDropRaceEvidence({ ...history, terminals: { [key]: at + 2000 } },
      { epoch: 'epoch', at: at + 1600, tick: 32, actors: {}, targets: {}, terminals: {} });
    assert.equal(merged.terminals[key], at + 2000); assert.equal(merged.tick, 40);
  });
  check('old Worker epoch cannot overwrite the current epoch', () => {
    const current = '2026-11-30|self|profit-live-2026-11-30T00:00:00Z|1';
    assert.equal(mergeDropRaceEvidence({ epoch: current, at: at + 3000 },
      { epoch: '2026-11-29|self|profit-live-2026-11-29T23:00:00Z|99', at: at + 5000 }).epoch, current);
  });
  check('late Worker response from the previous tick epoch stays rejected', () => {
    const current = { epoch: '2026-11-30|self|run|4', at: at + 4000, tick: 5 };
    const stale = { epoch: '2026-11-30|self|run|3', at: at + 5000, tick: 1000 };
    assert.equal(mergeDropRaceEvidence(current, stale).epoch, current.epoch);
    const observations = mergeDropRaceObservations(
      { [key]: { evidenceEpoch: current.epoch, tSettleMs: at + 4000 } },
      { [key]: { evidenceEpoch: stale.epoch, tSettleMs: at + 5000 } }
    );
    assert.equal(observations[key].evidenceEpoch, current.epoch);
  });
  check('stale Worker observation cannot erase a settled lifecycle', () => {
    const merged = mergeDropRaceObservations({ [key]: { tSettleMs: at + 2000, baseline: { selfDrop: 100 } } },
      { [key]: { tSettleMs: null, baseline: { selfDrop: 148 } } });
    assert.equal(merged[key].tSettleMs, at + 2000); assert.equal(merged[key].baseline.selfDrop, 100);
  });
  check('new epoch can reuse a numeric tick without inheriting an old terminal', () => {
    const oldEpoch = '2026-11-29|self|run-old|1';
    const newEpoch = '2026-11-30|self|run-new|0';
    const merged = mergeDropRaceObservations({ [key]: { evidenceEpoch: oldEpoch, tSettleMs: at } },
      { [key]: { evidenceEpoch: newEpoch, tSettleMs: null, tKillMs: at + 1000 } });
    assert.equal(merged[key].evidenceEpoch, newEpoch); assert.equal(merged[key].tSettleMs, null);
  });
  const state = {};
  observeDropRaceLifecycles(input(20), state, {}, {});
  observeDropRaceLifecycles(input(30), state, {}, {});
  observeDropRaceLifecycles(input(40, 148, []), state, {}, { [key]: settlement });
  const opened = consumeDropRaceLifecycles(input(40, 148, []), state)[0];
  check('production projection retains the known amount and earlier baseline', () => {
    assert.equal(opened.targetDrop, 96); assert.equal(opened.baseline.drop, 100);
    assert.equal(opened.targetDropAuthority, 'snapshot'); assert.equal(opened.matchedCoin, null);
  });
  check('legacy numeric settlement retains its amount through the new projection', () => {
    const legacyState = {};
    const legacySettlement = { ...settlement, targetDrop: 460, targetDropKnown: undefined };
    observeDropRaceLifecycles(input(40, 148, []), legacyState, {}, { [key]: legacySettlement });
    const event = consumeDropRaceLifecycles(input(40, 148, []), legacyState)[0];
    assert.equal(event.targetDrop, 460); assert.equal(event.targetDropKnown, true);
  });
  const end = { ...settlement, active: false, phase: 'expired', updatedAt: at + 5000 };
  const competitor = { ...target(39), userId: 'competitor', active: true };
  observeDropRaceLifecycles(input(100, 148, [competitor]), state, { [key]: settlement }, { [key]: end });
  const closed = consumeDropRaceLifecycles(input(100, 148, [competitor]), state)[0];
  check('production terminal attributes the early reward to self', () => {
    assert.equal(closed.disappearance.selfDropDelta, 48);
    assert.equal(closed.classificationReason, 'self-drop-increase');
    assert.equal(closed.attributionAuthority, 'realtime');
  });
  check('reintroduced active state cannot emit a second terminal', () => {
    observeDropRaceLifecycles(input(120, 148, []), state, { [key]: settlement }, { [key]: end });
    assert.equal(consumeDropRaceLifecycles(input(120), state).length, 0);
  });
  check('the same target/tick in a new run opens a distinct evidence generation', () => {
    const separateRuns = {}, admit = createDropRaceEventDeduplicator();
    observeDropRaceLifecycles(input(20), separateRuns, {}, { [key]: settlement }, { runId: 'run-1' });
    const first = consumeDropRaceLifecycles(input(20), separateRuns)[0];
    observeDropRaceLifecycles(input(20), separateRuns, {}, { [key]: settlement }, { runId: 'run-2' });
    const second = consumeDropRaceLifecycles(input(20), separateRuns)[0];
    assert.notEqual(first.evidenceEpoch, second.evidenceEpoch);
    assert(admit(first, at + 1000)); assert(admit(second, at + 1001));
  });
  check('producer does not invent an origin for missing coordinates', () => {
    const blank = {};
    observeDropRaceLifecycles(input(40, 148, []), blank, {}, { [key]: { ...settlement, x: null, y: null } });
    assert.equal(consumeDropRaceLifecycles(input(40), blank).length, 0);
  });
  const row = { event: 'expired', targetId: 'target', generation: key, evidenceEpoch: 'epoch', realtimeAuthority: 'realtime',
    dropPoint: { x: 100, y: 0 }, disappearance: { selfDropDelta: 0, competitorDropDeltas: [
      { id: 'competitor', delta: 39, authority: 'snapshot' }] } };
  check('unrelated competitor gain is unresolved', () => {
    assert.equal(sanitizeDropRaceLifecycle({ ...row, targetDrop: 96 }).classification, 'unresolved');
  });
  check('unknown target reward cannot establish competitor attribution', () => {
    assert.equal(sanitizeDropRaceLifecycle({ ...row, targetDrop: null }).classification, 'unresolved');
  });
  check('known zero reward remains distinct from unknown', () => {
    const out = sanitizeDropRaceLifecycle({ ...row, targetDrop: 0 });
    assert.equal(out.targetDrop, 0); assert.equal(out.targetDropKnown, true);
    assert.equal(out.classification, 'unresolved');
  });
  check('known zero target Drop is not overridden by a mismatching matched coin', () => {
    const out = sanitizeDropRaceLifecycle({ ...row, targetDrop: 0,
      matchedCoin: { authority: 'snapshot', amount: 78 },
      disappearance: { selfDropDelta: 0,
        competitorDropDeltas: [{ id: 'competitor', delta: 39, authority: 'snapshot' }] } });
    assert.equal(out.classificationReason, 'unmatched-competitor-drop-increase');
  });
  check('matching snapshot competitor gain still reaches strong inference', () => {
    const out = sanitizeDropRaceLifecycle({ ...row, targetDrop: 78 });
    assert.equal(out.classificationReason, 'snapshot-competitor-drop-increase');
  });
  check('matched coin amount can support a half-reward competitor delta', () => {
    const out = sanitizeDropRaceLifecycle({ ...row, targetDrop: null,
      matchedCoin: { authority: 'snapshot', amount: 460 },
      disappearance: { selfDropDelta: 0,
        competitorDropDeltas: [{ id: 'competitor', delta: 230, authority: 'snapshot' }] } });
    assert.equal(out.classificationReason, 'snapshot-competitor-drop-increase');
  });
  check('odd reward amount stays unresolved without a proven rounding rule', () => {
    const out = sanitizeDropRaceLifecycle({ ...row, targetDrop: 79 });
    assert.equal(out.classificationReason, 'unmatched-competitor-drop-increase');
  });
  check('server picker keeps authority over amount inference', () => {
    const out = sanitizeDropRaceLifecycle({ ...row, disappearance: { picker: { id: 'winner', authority: 'server' } } });
    assert.equal(out.classification, 'confirmed');
  });
  check('log boundary accepts one terminal and suppresses repeated and backwards phases', () => {
    const admit = createDropRaceEventDeduplicator();
    assert(admit({ ...row, event: 'kill' }, at)); assert(admit(row, at + 1));
    assert(!admit({ ...row, event: 'settled' }, at + 1000)); assert(!admit(row, at + 2000));
  });
  check('log boundary distinguishes epochs', () => {
    const admit = createDropRaceEventDeduplicator();
    assert(admit({ ...row, evidenceEpoch: 'old' }, at));
    assert(admit({ ...row, evidenceEpoch: 'new' }, at + 1));
  });
  check('reused target/tick across separate runs remains distinct', () => {
    const admit = createDropRaceEventDeduplicator();
    const legacy = { ...row, evidenceEpoch: null, tKillMs: at + 50 };
    assert(admit({ ...legacy, runId: 'profit-live-2026-11-29T23:00:00Z' }, at));
    assert(admit({ ...legacy, runId: 'profit-live-2026-11-30T00:00:00Z' }, at + 100));
  });
  check('distinct visible coins within one generation keep both evidence rows', () => {
    const admit = createDropRaceEventDeduplicator();
    assert(admit({ ...row, event: 'drop-visible', coinKey: 'coin-a' }, at));
    assert(admit({ ...row, event: 'drop-visible', coinKey: 'coin-b' }, at + 1));
    assert(!admit({ ...row, event: 'drop-visible', coinKey: 'coin-b' }, at + 2));
  });
  check('late terminal repeats remain suppressed across multi-hour log handoffs', () => {
    const admit = createDropRaceEventDeduplicator();
    assert(admit(row, at)); assert(!admit(row, at + 25 * 3600000));
  });
  check('selected target evidence survives a dense nearby population', () => {
    const crowd = Array.from({ length: 80 }, (_, i) => ({ ...target(i), userId: String(i) }));
    const evidence = observeDropRaceEvidence({}, input(20, 100, [...crowd, target()]), 'dense', ['target']);
    observeDropRaceEvidence(evidence, input(40, 148, crowd), 'dense', ['target']);
    assert.equal(dropRaceKnownTarget(evidence, 'target', at + 2000).drop, 96);
  });
  check('actual battle-log writer suppresses a repeated terminal before IO', () => {
    const fs = require('fs'), os = require('os'), path = require('path');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grasp-drop-evidence-'));
    try {
      const log = require('./combat-battle-log').createCombatBattleLog({ logDir: dir, now: () => at });
      assert.equal(log.recordDropRace(row, { atMs: at }).recorded, true);
      assert.equal(log.recordDropRace({ ...row, event: 'settled' }, { atMs: at + 1000 }).recorded, false);
      const file = path.join(dir, '2026-11-30/battles/drop-race.jsonl');
      assert.equal(fs.readFileSync(file, 'utf8').trim().split('\n').length, 1);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
  check('same log destination keeps duplicate protection across new canary instances', () => {
    const scope = {};
    assert(createDropRaceEventDeduplicator(scope)(row, at));
    assert(!createDropRaceEventDeduplicator(scope)(row, at + 1000));
    assert(createDropRaceEventDeduplicator({})(row, at + 1000));
  });
  check('missing identity remains explicit instead of guessed deduplication', () => {
    assert(createDropRaceEventDeduplicator()({ event: 'settled' }, at));
  });
  check('adapter persistence and stale patch preserve diagnostic evidence', () => {
    const adapter = createBrowserlessDecisionAdapter();
    adapter.patchState({ dropRaceEvidence: state.dropRaceEvidence, dropRaceObservations: state.dropRaceObservations });
    adapter.patchState({ dropRaceEvidence: { epoch: state.dropRaceEvidence.epoch, at, actors: {}, targets: {}, terminals: {} },
      dropRaceObservations: { [key]: { tSettleMs: null } } });
    const persisted = adapter.getRealtimePersistenceState();
    assert(persisted.dropRaceEvidence.terminals[key]); assert(persisted.dropRaceObservations[key].tSettleMs);
  });
  return { ok: true, cases: passed.length, passed };
}
module.exports = { runDropRaceEvidenceSelfTest };
if (require.main === module) console.log(JSON.stringify(runDropRaceEvidenceSelfTest(), null, 2));
