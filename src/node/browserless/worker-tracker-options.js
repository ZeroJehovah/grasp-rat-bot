'use strict';

function easyKillTrackerProxy(context = {}, effects = []) {
  const status = context.easyKillStatus && typeof context.easyKillStatus === 'object'
    ? context.easyKillStatus
    : { players: [], blockedUserIds: [], engagements: [] };
  const proxy = { status: () => status };
  for (const method of [
    'observeKillEvidence',
    'expirePendingOutcomes',
    'observeVisibleTargets',
    'recordImmediateFailure',
    'observeCombatEngagement',
    'observeCombatShot',
    'finishEngagement',
    'finishActiveEngagements'
  ]) {
    proxy[method] = (...args) => {
      effects.push({ tracker: 'easy-kill', method, args });
      return null;
    };
  }
  return proxy;
}

function completionTrackerProxy(context = {}) {
  const values = context.combatCompletionByUserId && typeof context.combatCompletionByUserId === 'object'
    ? context.combatCompletionByUserId
    : {};
  return {
    probability(userId) {
      return values[String(userId)] || {
        probability: 1 / 3,
        source: 'conservative-prior',
        attempts: 0,
        successes: 0,
        failures: 0,
        escapeRate: null,
        damageExchangeRatio: null
      };
    }
  };
}

// Each request owns its effects array. Remote navigation and realtime-only
// whitelist inputs stay with the corresponding Worker entrypoint.
function workerTrackerOptions(message, effects) {
  const context = message.context || {};
  return {
    ...message.options,
    dailyDamageUserIds: message.options?.dailyDamageUserIds || context.damageStatus?.userIds || [],
    easyKillPlayerTracker: easyKillTrackerProxy(context, effects),
    damagePlayerTracker: { status: () => context.damageStatus || { players: [], userIds: [] } },
    combatCompletionTracker: completionTrackerProxy(context),
    combatCompletionByUserId: context.combatCompletionByUserId || {}
  };
}

module.exports = { workerTrackerOptions };
