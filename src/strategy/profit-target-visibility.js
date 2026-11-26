'use strict';

function finiteNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

// Absence only invalidates profit navigation. It is neither death evidence nor
// combat authority. Allow the maximum native movement before deciding that a
// missing player could not simply have walked out of the visible circle.
function observeProfitTargetVisibilityCore(previous, input = {}) {
  const tick = finiteNumber(input.tick);
  const atMs = finiteNumber(input.atMs);
  const epoch = finiteNumber(input.tickEpoch);
  if (tick === null || atMs === null || epoch === null) return previous || null;
  const record = previous?.tickEpoch === epoch ? previous : null;
  if (record && (tick <= record.observationTick || atMs < record.observationAtMs)) return record;
  const x = finiteNumber(input.target?.x);
  const y = finiteNumber(input.target?.y);
  if (input.present === true) {
    if (x === null || y === null || input.target?.alive === false) return record;
    return {
      tickEpoch: epoch, x, y, seenTick: tick, seenAtMs: atMs,
      observationTick: tick, observationAtMs: atMs,
      missingSinceMs: null, missingFrames: 0, absentTick: null, absentAtMs: null
    };
  }
  if (!record) return null;
  const next = { ...record, observationTick: tick, observationAtMs: atMs };
  if (finiteNumber(record.absentTick) !== null) return next;
  const selfX = finiteNumber(input.self?.x);
  const selfY = finiteNumber(input.self?.y);
  const radius = finiteNumber(input.visibleRadiusCm);
  const gapMs = atMs - record.observationAtMs;
  const possibleTravelCm = Math.max(0, tick - record.seenTick) * 50;
  const definitelyInside = selfX !== null && selfY !== null && radius > 0
    && Math.hypot(record.x - selfX, record.y - selfY) + possibleTravelCm < radius;
  if (!definitelyInside || gapMs > 1500) {
    return { ...next, missingSinceMs: null, missingFrames: 0 };
  }
  next.missingSinceMs = record.missingSinceMs ?? atMs;
  next.missingFrames = record.missingFrames + 1;
  if (next.missingFrames >= 3 && atMs - next.missingSinceMs >= 300) {
    next.absentTick = tick;
    next.absentAtMs = atMs;
  }
  return next;
}

function profitTargetAbsenceBlocksSnapshotCore(record, candidate, input = {}) {
  if (!record || record.tickEpoch !== input.tickEpoch || finiteNumber(record.absentTick) === null) return false;
  const snapshotTick = finiteNumber(input.snapshotTick);
  // Receipt time and a new worker generation cannot make an old game tick new.
  if (snapshotTick === null || snapshotTick <= record.absentTick) return true;
  const x = finiteNumber(candidate?.x);
  const y = finiteNumber(candidate?.y);
  const selfX = finiteNumber(input.self?.x);
  const selfY = finiteNumber(input.self?.y);
  const radius = finiteNumber(input.visibleRadiusCm);
  const realtimeTick = finiteNumber(input.realtimeTick);
  if (realtimeTick === null || realtimeTick < snapshotTick) return false;
  const possibleTravelCm = Math.max(0, realtimeTick - snapshotTick) * 50;
  // A newer off-screen position may compete normally. A still-empty in-view
  // point is contradicted only if even maximum subsequent travel stays inside.
  return x !== null && y !== null && selfX !== null && selfY !== null && radius > 0
    && Math.hypot(x - selfX, y - selfY) + possibleTravelCm < radius;
}

function mergeProfitTargetVisibilityCore(current = {}, incoming = {}) {
  const merged = { ...current };
  for (const [id, record] of Object.entries(incoming || {})) {
    if (!record || !Number.isFinite(record.tickEpoch) || !Number.isFinite(record.observationTick)) continue;
    const previous = merged[id];
    if (!previous || record.tickEpoch > previous.tickEpoch
      || (record.tickEpoch === previous.tickEpoch && record.observationTick > previous.observationTick)) {
      merged[id] = { ...record };
    }
  }
  return merged;
}

module.exports = {
  observeProfitTargetVisibilityCore,
  profitTargetAbsenceBlocksSnapshotCore,
  mergeProfitTargetVisibilityCore
};
