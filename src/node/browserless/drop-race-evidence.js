'use strict';

// Diagnostic memory only. Never consumed by movement, profit or combat policy.
const MAX_ACTORS = 16;
const MAX_SAMPLES = 8;
const MAX_AGE_MS = 12000;
const MAX_GAP_MS = 2000;
const TERMINAL_TTL_MS = 26 * 3600000;
const MAX_TERMINALS = 256;
const finite = value => value === null || value === undefined || value === ''
  ? null : (Number.isFinite(Number(value)) ? Number(value) : null);
const id = value => String(value?.userId ?? value?.user_id ?? value?.id ?? '');
const authority = value => ['snapshot', 'realtime'].includes(value) ? value
  : value === 'native' ? 'realtime' : '';
const bounded = (record, max, time) => Object.fromEntries(Object.entries(record || {})
  .sort((a, b) => time(b[1]) - time(a[1])).slice(0, max));

function compareEvidenceEpoch(left, right) {
  const a = String(left || '').split('|');
  const b = String(right || '').split('|');
  if (a[0] !== b[0]) return a[0] < b[0] ? -1 : 1;
  if (a[1] !== b[1]) return 0;
  if (a[2] !== b[2]) return a[2] < b[2] ? -1 : 1;
  if (a.length >= 4 && b.length >= 4) {
    const generation = Number(a[3]) - Number(b[3]);
    if (Number.isFinite(generation) && generation !== 0) return Math.sign(generation);
  }
  if (a[4] !== b[4]) return String(a[4] || '') < String(b[4] || '') ? -1 : 1;
  return 0;
}

function mergeDropRaceEvidence(current = {}, incoming = {}) {
  if (!incoming || typeof incoming !== 'object') return current || {};
  if (current.epoch !== incoming.epoch) {
    const epochOrder = compareEvidenceEpoch(current.epoch, incoming.epoch);
    if (epochOrder) return epochOrder > 0 ? current : incoming;
    return Number(incoming.at || 0) >= Number(current.at || 0) ? incoming : current;
  }
  const at = Math.max(Number(current.at || 0), Number(incoming.at || 0));
  const actors = { ...(current.actors || {}) };
  for (const [key, value] of Object.entries(incoming.actors || {})) {
    const samples = new Map();
    for (const sample of [...(Array.isArray(actors[key]) ? actors[key] : []), ...(Array.isArray(value) ? value : [])]) {
      if (at - sample.lastAt > MAX_AGE_MS) continue;
      const k = `${sample.tick}:${sample.at}:${sample.drop}:${sample.authority}`;
      const old = samples.get(k);
      if (!old || sample.lastAt > old.lastAt) samples.set(k, sample);
    }
    actors[key] = [...samples.values()].sort((a, b) => a.tick - b.tick || a.at - b.at).slice(-MAX_SAMPLES);
  }
  const targets = { ...(current.targets || {}) };
  for (const [key, value] of Object.entries(incoming.targets || {})) {
    if (!targets[key] || value.at >= targets[key].at) targets[key] = value;
  }
  const terminals = { ...(current.terminals || {}) };
  for (const [key, value] of Object.entries(incoming.terminals || {})) {
    terminals[key] = Math.max(Number(terminals[key] || 0), Number(value || 0));
  }
  const newerPriority = Number(incoming.at || 0) >= Number(current.at || 0)
    ? incoming.priorityIds : current.priorityIds;
  const olderPriority = Number(incoming.at || 0) >= Number(current.at || 0)
    ? current.priorityIds : incoming.priorityIds;
  const priorityIds = [...new Set([...(newerPriority || []), ...(olderPriority || [])])].slice(0, MAX_ACTORS);
  return { epoch: current.epoch, at, tick: Math.max(current.tick || 0, incoming.tick || 0),
    priorityIds,
    actors: trimPriority(actors, priorityIds, a => a.at(-1)?.lastAt || 0),
    targets: trimPriority(Object.fromEntries(Object.entries(targets).filter(([, t]) => at - t.at <= MAX_AGE_MS)),
      priorityIds, t => t.at),
    terminals: bounded(Object.fromEntries(Object.entries(terminals).filter(([, t]) => at - t <= TERMINAL_TTL_MS)), MAX_TERMINALS, t => t) };
}

function trimPriority(record, priorityIds, stamp) {
  const rank = new Map((priorityIds || []).map((key, index) => [String(key), index]));
  return Object.fromEntries(Object.entries(record || {})
    .sort((a, b) => (rank.get(a[0]) ?? Infinity) - (rank.get(b[0]) ?? Infinity)
      || stamp(b[1]) - stamp(a[1]))
    .slice(0, MAX_ACTORS));
}

function observeDropRaceEvidence(previous, input, epoch, priorityIds = []) {
  const at = finite(input?.nowMs);
  const tick = finite(input?.tick ?? input?.realtime?.tick);
  if (at === null || tick === null) return previous || {};
  const state = previous && previous.epoch === epoch ? previous : { epoch, actors: {}, targets: {}, terminals: {} };
  if (Number(state.at || 0) > at || Number(state.tick || 0) > tick) return state;
  state.at = at;
  state.tick = tick;
  const priority = new Set(priorityIds.map(String));
  priority.add(id(input.self));
  const visible = input.visibleTargets || [];
  for (const actor of visible) {
    if (actor?.authority === 'realtime'
      && actor?.alive !== false
      && finite(actor?.hp) > 0
      && (actor?.active === true || String(actor?.mode || actor?.current_join_mode || '').toLowerCase() === 'active')) {
      priority.add(id(actor));
    }
  }
  const priorityOrder = [...new Set([id(input.self), ...priorityIds.map(String),
    ...visible.filter(a => priority.has(id(a))).map(id)])].filter(Boolean).slice(0, MAX_ACTORS);
  const actors = [input.self, ...visible.filter(a => priority.has(id(a))
    && id(a) !== id(input.self)).sort((a, b) => priorityOrder.indexOf(id(a)) - priorityOrder.indexOf(id(b))),
  ...visible.filter(a => !priority.has(id(a)))].slice(0, MAX_ACTORS);
  for (const actor of actors) {
    const key = id(actor);
    const drop = finite(actor?.drop);
    const source = authority(actor?.dropAuthority)
      || (actor?.authority === 'realtime' ? 'realtime' : '');
    if (!key || drop === null || actor?.dropKnown === false || !source) continue;
    const samples = state.actors[key] || [];
    const latest = samples.at(-1);
    if (latest && latest.drop === drop && latest.authority === source
      && at - latest.lastAt <= MAX_GAP_MS) {
      latest.lastAt = at;
      latest.lastTick = tick;
    } else {
      samples.push({ drop, authority: source, tick, at, lastTick: tick, lastAt: at });
    }
    state.actors[key] = samples.filter(s => at - s.lastAt <= MAX_AGE_MS).slice(-MAX_SAMPLES);
    if (actor !== input.self && actor.authority === 'realtime' && finite(actor.hp) > 0 && actor.alive !== false) {
      state.targets[key] = { drop, authority: source, tick, at };
    }
  }
  state.priorityIds = priorityOrder;
  state.actors = trimPriority(state.actors, priorityOrder, a => a.at(-1)?.lastAt || 0);
  state.targets = trimPriority(Object.fromEntries(Object.entries(state.targets)
    .filter(([, t]) => at - t.at <= MAX_AGE_MS)), priorityOrder, t => t.at);
  state.terminals = bounded(Object.fromEntries(Object.entries(state.terminals).filter(([, t]) => at - t <= TERMINAL_TTL_MS)), MAX_TERMINALS, t => t);
  return state;
}

function dropRaceKnownTarget(evidence, targetId, nowMs) {
  const target = evidence?.targets?.[String(targetId)];
  return target && nowMs >= target.at && nowMs - target.at <= MAX_AGE_MS ? target : null;
}

function dropRaceBaselineBeforeKill(evidence, self, competitors, settlement, nowMs) {
  const known = dropRaceKnownTarget(evidence, settlement.targetId, nowMs);
  const killTick = finite(settlement.confirmedEvidenceTick ?? settlement.evidenceMinTick);
  const cutoffTick = known && nowMs - known.at <= MAX_GAP_MS
    ? Math.min(known.tick, killTick ?? known.tick) : killTick;
  const actorBaseline = actor => {
    const samples = evidence?.actors?.[id(actor)] || [];
    const sample = cutoffTick === null ? null : [...samples].reverse().find(s => (
      s.tick <= cutoffTick && s.lastTick >= cutoffTick - MAX_GAP_MS / 50
      && nowMs >= s.lastAt && nowMs - s.lastAt <= MAX_AGE_MS
    ));
    if (sample) return { drop: sample.drop, authority: sample.authority,
      observedAtMs: Math.min(sample.lastAt, known?.at ?? sample.lastAt), tick: Math.min(sample.lastTick, cutoffTick), source: 'pre-kill-observation' };
    return { drop: actor?.dropKnown === false ? null : finite(actor?.drop), authority: authority(actor?.dropAuthority)
      || (actor?.authority === 'realtime' ? 'realtime' : ''), observedAtMs: nowMs,
      tick: finite(evidence?.tick), source: 'settlement-open-observation' };
  };
  const own = actorBaseline(self);
  return { selfDrop: own.drop, selfDropAuthority: own.authority, selfObservation: own,
    competitorDrops: Object.fromEntries(competitors.map(a => [id(a), actorBaseline(a)])) };
}

function mergeDropRaceObservations(current = {}, incoming = {}) {
  const result = { ...current };
  for (const [key, value] of Object.entries(incoming || {})) {
    const old = result[key];
    if (old?.evidenceEpoch && value?.evidenceEpoch && old.evidenceEpoch !== value.evidenceEpoch) {
      const epochOrder = compareEvidenceEpoch(old.evidenceEpoch, value.evidenceEpoch);
      const stamp = v => Number(v.tSettleMs || v.tLastVisibleMs || v.tKillMs || 0);
      result[key] = epochOrder ? (epochOrder > 0 ? old : value)
        : (stamp(value) >= stamp(old) ? value : old);
    } else {
      result[key] = old?.tSettleMs ? { ...value, ...old } : { ...old, ...value };
    }
  }
  return bounded(result, 32, value => Number(value.tSettleMs || value.tLastVisibleMs || value.tKillMs || 0));
}

const destinationHistories = new Map();
function createDropRaceEventDeduplicator(scope = null) {
  const seen = scope ? (destinationHistories.get(scope) || new Map()) : new Map();
  if (scope) {
    destinationHistories.set(scope, seen);
    while (destinationHistories.size > 8) destinationHistories.delete(destinationHistories.keys().next().value);
  }
  return (detail, nowMs = Date.now()) => {
    if (!detail?.generation || !detail?.targetId) return true;
    const terminal = ['settled', 'expired'].includes(detail.event);
    const day = new Date(nowMs + 8 * 3600000).toISOString().slice(0, 10);
    const phase = terminal ? `terminal:${detail.tKillMs || ''}`
      : (detail.event === 'drop-visible'
          ? `drop-visible:${detail.coinKey || detail.tDropMs || ''}`
          : detail.event);
    const run = detail.runId || detail.controlGeneration || detail.tKillMs || day;
    const epoch = detail.evidenceEpoch || `${day}|legacy|${run}`;
    const key = `${epoch}:${detail.generation}:${detail.targetId}:${phase}`;
    for (const [k, at] of seen) if (nowMs - at > 26 * 3600000) seen.delete(k);
    if (seen.has(key)) return false;
    seen.set(key, nowMs);
    while (seen.size > 4096) seen.delete(seen.keys().next().value);
    return true;
  };
}

module.exports = { MAX_ACTORS, MAX_SAMPLES, observeDropRaceEvidence, mergeDropRaceEvidence,
  dropRaceKnownTarget, dropRaceBaselineBeforeKill, mergeDropRaceObservations, createDropRaceEventDeduplicator };
