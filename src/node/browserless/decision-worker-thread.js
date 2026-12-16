'use strict';

const os = require('os');
const { parentPort, workerData } = require('worker_threads');
const { workerTrackerOptions } = require('./worker-tracker-options');
const { performance } = require('perf_hooks');
const {
  createBrowserlessDecisionAdapter,
  summarizeBrowserlessDecision
} = require('./decision-adapter');

// Full profit/route planning is advisory background work. On Linux, keep it
// below the realtime WebSocket thread so a one-second planner burst consumes
// frame gaps instead of descheduling safety/combat control on a saturated VPS.
// A stale result is already discarded by the caller; failure to adjust the
// thread-local priority is non-fatal on unsupported platforms.
if (process.platform === 'linux') {
  try {
    if (os.getPriority(0) < 10) os.setPriority(0, 10);
  } catch (_) {}
}

const adapter = createBrowserlessDecisionAdapter(workerData?.options || {});

function dynamicOptions(message, effects) {
  return {
    ...workerTrackerOptions(message, effects),
    remoteProfitBatch: message.context?.remoteProfitBatch || null
  };
}

parentPort.on('message', message => {
  if (!message || typeof message !== 'object') return;
  try {
    if (message.kind === 'decide') {
      const started = performance.now();
      if (message.statePatch) adapter.patchState?.(message.statePatch);
      const effects = [];
      const decision = adapter.decide(message.state, {
        ...dynamicOptions(message, effects),
        includeDecisionStateSummary: false
      });
      const summary = summarizeBrowserlessDecision(decision);
      const decisionJsonBytes = Buffer.byteLength(JSON.stringify(decision));
      const summaryJsonBytes = Buffer.byteLength(JSON.stringify(summary));
      parentPort.postMessage({
        kind: 'decision',
        id: message.id,
        decision,
        summary,
        effects,
        responseScale: {
          effectCount: effects.length,
          decisionJsonBytes,
          summaryJsonBytes,
          applyPatchItemCount: Object.keys(decision?.stateful || {}).length + effects.length,
          visibleTargetCount: Number(summary?.input?.visibleTargetCount ?? summary?.input?.nearby?.visibleTargetCount ?? 0),
          profitCandidateCount: Number(summary?.profit?.candidates?.length || 0),
          combatCandidateCount: Number(summary?.combat?.candidates?.length || 0),
          remoteProfitCandidateCount: Number(summary?.profit?.remoteProfit?.candidateCount || decision?.remoteProfit?.candidateCount || 0)
        },
        computeMs: performance.now() - started,
        requestAtMs: message.requestAtMs || 0
      });
      return;
    }
    if (message.kind === 'observe-action') {
      adapter.observeActionResult?.(message.actionResult, message.decision, message.options || {});
      return;
    }
    if (message.kind === 'barrier') {
      parentPort.postMessage({ kind: 'barrier', id: message.id });
      return;
    }
    throw new Error(`unsupported decision worker operation: ${message.kind}`);
  } catch (error) {
    parentPort.postMessage({
      kind: 'request-error',
      id: message.id || 0,
      operation: message.kind || '',
      error: error?.stack || error?.message || String(error)
    });
  }
});

parentPort.postMessage({ kind: 'ready' });
