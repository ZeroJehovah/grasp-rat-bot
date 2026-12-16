'use strict';

const path = require('path');
const {
  DEFAULT_LOCAL_TARGET_WHITELIST_FILE,
  DEFAULT_TARGET_WHITELIST_URL
} = require('./target-whitelist');

const MIN_SNAPSHOT_EDGE_INTERVAL_MS = 30000;

const DEFAULTS = {
  gameOrigin: 'https://grasp-rat-game.h-e.top',
  wsPath: '/ws',
  wsExtraQuery: 'compress=gzip%2Cdeflate',
  snapshotPath: '/snapshot',
  targetWhitelistUrl: DEFAULT_TARGET_WHITELIST_URL,
  targetWhitelistFile: DEFAULT_LOCAL_TARGET_WHITELIST_FILE,
  targetWhitelistTimeoutMs: 7000,
  targetWhitelistMaxNames: 100,
  dataDir: path.join(process.cwd(), 'data', 'browserless-runner'),
  logDir: '',
  statusHost: '127.0.0.1',
  statusPort: 18767,
  webToken: '',
  readOnly: true,
  controlMode: 'read-only',
  canaryProfile: '',
  dryRun: true,
  once: false,
  logRetentionDays: 2,
  wsConnectTimeoutMs: 10000,
  readOnlyProbeMs: 30000,
  frameGapAlertMs: 2000,
  transportHealthWindowMs: 10000,
  transportHealthActiveWarmupMs: 1000,
  transportHealthActiveHoldMs: 2500,
  transportLatencyDecisionWindowMs: 3000,
  transportLatencyExitMs: 2500,
  transportLatencyExitSustainMs: 2000,
  transportFrameLossExitRate: 0.05,
  transportFrameLossExitSustainMs: 2000,
  transportFrameLossMinimumExpectedTicks: 100,
  leaveRetryMax: 3,
  leaveRetryMs: 200,
  leaveHedgeMs: 1000,
  leaveDangerHedgeMs: 350,
  httpTimeoutMs: 10000,
  sourceIpProbeTimeoutMs: 60000,
  decisionIntervalMs: 1000,
  loopDelayMs: 30000,
  loginIntervalMs: 60000,
  actionSettlementRecoveryMaxMs: 10000,
  dailyFirstLoginDelayMs: 0,
  dailyResetExitLeadMs: 10000,
  dailyResetLoginDelayMs: 10000,
  loginPointSafetySuccessRequired: 1,
  loginPointSafetyProbeIntervalMs: 30000,
  loginPointSafetyLowHpThreshold: 50,
  loginPointSafetyLowHpBaseRadius: 15000,
  loginPointSafetyLowHpRadiusIncrement: 500,
  loginPointSingleBlockerBypassMs: 3600000,
  loginPointReloginShortcutEnabled: true,
  loginPointReloginShortcutMinCurrentDistanceCm: 40000,
  loginPointReloginShortcutMinGainCm: 30000,
  loginPointReloginShortcutMaxLoginDistanceRatio: 0.75,
  loginPointReloginShortcutMinNetGainMs: 30000,
  loginPointReloginShortcutPlanSpeedCmPerS: 950,
  loginPointReloginShortcutBaseOverheadMs: 12000,
  loginPointReloginShortcutSnapshotEdgeOverheadMs: 65000,
  loginPointReloginShortcutSourceIpProbeOverheadMs: 50000,
  loginPointReloginShortcutFreshMaxMs: 120000,
  loginPointReloginShortcutMaxPointDriftCm: 5000,
  loginPointReloginShortcutTargetMinDrop: 50,
  loginPointReloginShortcutTargetMaxDriftCm: 2000,
  loginPointReloginShortcutMaxPerSession: 1,
  loginPointReloginShortcutMaxPerDay: 6,
  loginPointReloginShortcutCooldownMs: 300000,
  snapshotEdgeEnabled: true,
  snapshotEdgeIntervalMs: MIN_SNAPSHOT_EDGE_INTERVAL_MS,
  snapshotEdgeMaxWaitMs: 60000,
  snapshotEdgeMaxErrors: 3,
  snapshotEdgeBackoffMs: 60000,
  staleSelfMs: 3000,
  staleSelfConfirmMs: 2000,
  noSelfGraceMs: 3000,
  staminaExhaustedBelowMs: 200,
  movementCommandIntervalMs: 500,
  movementTargetDeadZoneCm: 900,
  movementSettlementFrames: 2,
  movementSettlementStallMs: 5000,
  movementSettlementMinDistanceCm: 80,
  singleCoinBaitEnabled: true,
  singleCoinBaitHoldRadiusCm: 1000,
  browserlessCenterActivityRadiusCm: 100000,
  browserlessOutsideCenterIdleExitMs: 180000,
  browserlessProfitPursuitMaxMs: 60000,
  browserlessProfitPursuitSuppressMs: 60000,
  browserlessDangerousTargetCooldownMs: 900000,
  browserlessProfitPursuitMinDamageMs: 60000,
  browserlessProfitPursuitMinDamageHp: 10,
  browserlessProfitPursuitSoftMovementStaminaMs: 100000,
  browserlessProfitPursuitHardNoDamageMs: 180000,
  browserlessProfitPursuitHardMovementStaminaMs: 300000,
  browserlessProfitPursuitPressureCycleMs: 60000,
  combatEnabled: false,
  dynamicWhitelistProximitySafetyEnabled: true,
  dynamicWhitelistStaminaExemptionEnabled: true,
  // 长周期体力豁免要求 100% 满(1h 3000000/3000000, 1d 20000000/20000000), 不使用通用的
  // staminaFullRatio=0.98: 0.98 的 2% 余量在 1h 预算上是 60000 milli(约 120 发), 正在对射的
  // 动态白名单成员也跌不破该阈值, 会被一直判成挂机并被设成主目标。
  dynamicWhitelistStaminaExemptionFullRatio: 1,
  preTargetIncomingDodgeEnabled: true,
  combatRobustDodgeEnabled: true,
  combatDistanceAwareDodgeEnabled: true,
  combatCloseBandReserveEnabled: true,
  combatMovementStabilityEnabled: false,
  combatSafeLaneLatchEnabled: true,
  combatSafeRetreatInterceptEnabled: false,
  combatTargetSwitchUrgentReversalGuardEnabled: false,
  combatShootMinIntervalMs: 500,
  combatControlIntervalMs: 50,
  combatClosePressureMinRangeCm: 4500,
  combatClosePressureMaxRangeCm: 5500,
  combatFrameJitterMs: 50,
  combatClosePressureHysteresisCm: 300,
  combatClosePressureShootEveryMs: 500,
  combatClosePressureMinSelfHp: 60,
  combatClosePressureMaxHpGap: 20,
  primaryFinishRaceWindowMs: 1800,
  primaryFinishRaceMaxShots: 3,
  primaryFinishRaceTargetHpMax: 55,
  incomingPressureEvidenceLeaseMs: 2500,
  combatResidualDodgeContinuationMs: 650,
  combatRewardFinishBackAwayHoldEnabled: true,
  combatRewardFinishHoldMinSelfHp: 50,
  combatRealtimeTargetFreshMs: 500,
  combatDodgeOwnershipHoldMs: 500,
  combatCoverEnabled: true,
  combatCoverMarginCm: 140,
  combatCoverPositionFreshMs: 500,
  combatCoverMaxPrimaryDistanceCm: 3000,
  combatCoverHoldDistanceCm: 100,
  combatCoverDirectionHoldMs: 500,
  combatCoverPulseMs: 120,
  combatLootRacePositioningEnabled: true,
  combatLootRaceMinDrop: 10,
  combatLootRaceMaxKillHorizonMs: 1200,
  combatLootRaceCompetitorEtaMarginMs: 350,
  combatLootRaceMinSelfHp: 50,
  combatLootRaceMinOwnEtaMs: 250,
  combatEfficiencyWindowMs: 0,
  combatEfficiencyReferenceDamageHp: 9,
  combatEfficiencyExpectedDamagePerShot: 3,
  combatEfficiencyExpectedShotCadenceMs: 500,
  combatEfficiencyMinimumWindowMs: 1000,
  combatEfficiencyCloseStepCm: 1000,
  combatEfficiencyMinimumDistanceCm: 1000,
  combatEfficiencyRequiredCloserRatio: 0.5,
  combatEfficiencySampleGapCapMs: 250,
  combatResponsePolicyShadowConfirmTicks: 6,
  combatResponsePolicyShadowMinimumHoldMs: 500,
  combatTrajectoryCoverageMode: 'live-single',
  combatEvasiveAimEnabled: true,
  combatEvasiveAimTriggerEnabled: false,
  combatEvasiveAimEarlyDetectionEnabled: true,
  wsTraceEnabled: false,
  wsTracePayload: true,
  wsTraceMaxPayloadChars: 0,
  sourceIp: '',
  sourceIps: [],
  sourceIpInterface: 'enp0s6',
  loginPointX: null,
  loginPointY: null,
  loginPointHp: null,
  playerDropPickupRadiusCm: 150,
  invulnerableProfitApproachDistanceCm: 150,
  invulnerableProfitArrivalHysteresisCm: 100,
  // Active invulnerable targets wait outside the effective danger band instead
  // of sitting on the 15000cm bullet-range boundary; the hysteresis is one
  // 1000ms decision step of travel so the station cannot oscillate.
  invulnerableActiveProfitApproachDistanceCm: 11000,
  invulnerableActiveProfitArrivalHysteresisCm: 1000,
  invulnerableProfitWaitStaminaWeight: 0.5,
  invulnerableProfitApproachSlackMs: 10000,
  invulnerableProfitAxisSpeedCmPerSec: 950,
  invulnerableProfitDiagonalSpeedCmPerSec: 940,
  invulnerableProfitRouteSegmentOverheadMs: 120,
  afkAttackFireMaxRangeCm: 14500,
  afkAttackDynamicFireEnabled: true,
  afkAttackOwnDamageRateHpPerSec: 3,
  afkAttackExternalDamageRateHpPerSec: 2.05,
  afkAttackProjectileSpeedCmPerSec: 10000,
  afkAttackHpSafetyBuffer: 3,
  dynamicProfitThresholdEnabled: true,
  browserlessRemoteProfitTargetsEnabled: true,
  profitThresholdCoinsPer10Stamina: 1,
  profitThresholdHourlyStaminaLimit: 3000,
  profitThresholdResetReserveMs: 1000,
  profitThresholdResetReserveStamina: 0,
  recoveryPriorityLowHpApproachStaminaMilli: 75000,
  recoveryPriorityHighHpApproachStaminaMilli: 150000
};

const CANARY_PROFILES = {
  'read-only': 'read-only',
  'movement-only': 'movement-only',
  profit: 'non-combat-profit',
  'combat-dry-run': 'combat-dry-run',
  'combat-live': 'combat-live'
};

function boolEnv(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  return /^(?:1|true|yes|on)$/i.test(String(value).trim());
}

function numberEnv(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function trajectoryCoverageMode(value, fallback = 'live-single') {
  const allowed = new Set(['off', 'shadow', 'live-single', 'live-volley']);
  const normalized = String(value || '').trim().toLowerCase();
  if (allowed.has(normalized)) return normalized;
  const normalizedFallback = String(fallback || '').trim().toLowerCase();
  return allowed.has(normalizedFallback) ? normalizedFallback : 'live-single';
}

function listEnv(value, fallback = []) {
  if (Array.isArray(value)) return value.map(item => String(item || '').trim()).filter(Boolean);
  if (value === undefined || value === null || value === '') return fallback.slice();
  return String(value)
    .split(/[\s,;]+/g)
    .map(item => item.trim())
    .filter(Boolean);
}

function applyCanaryProfile(config, profile) {
  const value = String(profile || '').trim();
  if (!value) return config;
  const controlMode = CANARY_PROFILES[value];
  if (!controlMode) throw new Error(`unsupported canary profile: ${profile}`);
  config.canaryProfile = value;
  config.controlMode = controlMode;
  config.readOnly = controlMode === 'read-only';
  return config;
}

const CONTROL_MODES = ['read-only', 'movement-only', 'non-combat-profit', 'profit-live', 'combat-dry-run', 'combat-live'];
const MODE_FLAGS = new Map(CONTROL_MODES.map(mode => [`--${mode}`, mode]));

// DEFAULTS is the environment option list. CLI exposure is opt-in, including
// switches for which only the negative spelling is supported.
function optionName(key) {
  return key.replace(/^browserless/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/(\D)(\d+)/g, '$1-$2').toLowerCase();
}

const ENV_SUFFIX = {
  readOnlyProbeMs: 'READONLY_PROBE_MS',
  loginPointReloginShortcutEnabled: 'LOGIN_POINT_RELOGIN_SHORTCUT'
};
const ENV_OPTIONS = Object.keys(DEFAULTS).map(key => {
  const suffix = ENV_SUFFIX[key] || optionName(key).replaceAll('-', '_').toUpperCase();
  return [key, `GRASP_RAT_BROWSERLESS_${suffix}`];
});

const NUMBER_FLAGS = new Map([
  'statusPort', 'logRetentionDays', 'readOnlyProbeMs', 'frameGapAlertMs',
  'transportHealthWindowMs', 'transportHealthActiveWarmupMs', 'transportHealthActiveHoldMs',
  'transportLatencyDecisionWindowMs', 'transportLatencyExitMs', 'transportLatencyExitSustainMs',
  'transportFrameLossExitRate', 'transportFrameLossExitSustainMs', 'transportFrameLossMinimumExpectedTicks',
  'targetWhitelistTimeoutMs', 'targetWhitelistMaxNames', 'decisionIntervalMs', 'loopDelayMs',
  'loginIntervalMs', 'actionSettlementRecoveryMaxMs', 'dailyFirstLoginDelayMs',
  'dailyResetExitLeadMs', 'dailyResetLoginDelayMs', 'loginPointSafetySuccessRequired',
  'loginPointSafetyProbeIntervalMs', 'loginPointSingleBlockerBypassMs', 'snapshotEdgeIntervalMs',
  'snapshotEdgeMaxWaitMs', 'snapshotEdgeMaxErrors', 'snapshotEdgeBackoffMs',
  'staleSelfMs', 'staleSelfConfirmMs', 'noSelfGraceMs', 'staminaExhaustedBelowMs',
  'movementCommandIntervalMs', 'movementTargetDeadZoneCm', 'movementSettlementFrames',
  'movementSettlementStallMs', 'movementSettlementMinDistanceCm',
  'browserlessCenterActivityRadiusCm', 'browserlessOutsideCenterIdleExitMs',
  'browserlessProfitPursuitMaxMs', 'browserlessProfitPursuitSuppressMs', 'browserlessDangerousTargetCooldownMs',
  'browserlessProfitPursuitMinDamageMs', 'browserlessProfitPursuitMinDamageHp',
  'browserlessProfitPursuitSoftMovementStaminaMs', 'browserlessProfitPursuitHardNoDamageMs',
  'browserlessProfitPursuitHardMovementStaminaMs', 'browserlessProfitPursuitPressureCycleMs',
  'combatShootMinIntervalMs', 'combatControlIntervalMs', 'combatClosePressureMinRangeCm',
  'combatClosePressureMaxRangeCm', 'combatFrameJitterMs', 'combatClosePressureHysteresisCm',
  'combatClosePressureShootEveryMs', 'combatClosePressureMinSelfHp', 'combatClosePressureMaxHpGap',
  'combatLootRaceMinDrop', 'combatLootRaceMaxKillHorizonMs', 'combatLootRaceCompetitorEtaMarginMs',
  'combatLootRaceMinSelfHp', 'combatLootRaceMinOwnEtaMs', 'combatEfficiencyWindowMs',
  'combatEfficiencyReferenceDamageHp', 'combatEfficiencyExpectedDamagePerShot',
  'combatEfficiencyExpectedShotCadenceMs', 'combatEfficiencyMinimumWindowMs', 'combatEfficiencyCloseStepCm',
  'combatEfficiencyMinimumDistanceCm', 'combatEfficiencyRequiredCloserRatio', 'combatEfficiencySampleGapCapMs',
  'combatResponsePolicyShadowConfirmTicks', 'combatResponsePolicyShadowMinimumHoldMs',
  'wsTraceMaxPayloadChars', 'sourceIpProbeTimeoutMs', 'loginPointX', 'loginPointY', 'loginPointHp',
  'loginPointReloginShortcutMinCurrentDistanceCm', 'loginPointReloginShortcutMinGainCm',
  'loginPointReloginShortcutMaxLoginDistanceRatio', 'loginPointReloginShortcutMinNetGainMs',
  'loginPointReloginShortcutPlanSpeedCmPerS', 'loginPointReloginShortcutBaseOverheadMs',
  'loginPointReloginShortcutSnapshotEdgeOverheadMs', 'loginPointReloginShortcutSourceIpProbeOverheadMs',
  'loginPointReloginShortcutFreshMaxMs', 'loginPointReloginShortcutMaxPointDriftCm',
  'loginPointReloginShortcutTargetMinDrop', 'loginPointReloginShortcutTargetMaxDriftCm',
  'loginPointReloginShortcutMaxPerSession', 'loginPointReloginShortcutMaxPerDay',
  'loginPointReloginShortcutCooldownMs', 'profitThresholdCoinsPer10Stamina', 'profitThresholdHourlyStaminaLimit',
  'profitThresholdResetReserveMs', 'profitThresholdResetReserveStamina',
  'recoveryPriorityLowHpApproachStaminaMilli', 'recoveryPriorityHighHpApproachStaminaMilli'
].map(key => [`--${optionName(key)}`, key]));

const SWITCHES = new Map([
  ['--dry-run', ['dryRun', true]], ['--live', ['dryRun', false]], ['--once', ['once', true]],
  ['--no-combat-robust-dodge', ['combatRobustDodgeEnabled', false]],
  ['--no-combat-close-band-reserve', ['combatCloseBandReserveEnabled', false]],
  ['--ws-trace-summary-only', ['wsTracePayload', false]], ['--self-test', ['selfTest', true]],
  ['--help', ['help', true]], ['-h', ['help', true]]
]);
for (const key of [
  'combatEnabled', 'snapshotEdgeEnabled', 'dynamicWhitelistProximitySafetyEnabled',
  'dynamicWhitelistStaminaExemptionEnabled', 'preTargetIncomingDodgeEnabled',
  'combatDistanceAwareDodgeEnabled', 'combatMovementStabilityEnabled', 'combatSafeLaneLatchEnabled',
  'combatSafeRetreatInterceptEnabled', 'combatLootRacePositioningEnabled', 'combatEvasiveAimEnabled',
  'combatEvasiveAimTriggerEnabled', 'combatEvasiveAimEarlyDetectionEnabled', 'wsTraceEnabled',
  'loginPointReloginShortcutEnabled', 'dynamicProfitThresholdEnabled'
]) {
  const name = key === 'combatEnabled' || key === 'snapshotEdgeEnabled' ? key : key.replace(/Enabled$/, '');
  SWITCHES.set(`--${optionName(name)}`, [key, true]);
  SWITCHES.set(`--no-${optionName(name)}`, [key, false]);
}

function numericOption(key, raw, fallback) {
  const value = numberEnv(raw, fallback);
  switch (key) {
    case 'loginIntervalMs': return Math.max(60000, value);
    case 'actionSettlementRecoveryMaxMs': return Math.min(30000, Math.max(3000, value));
    case 'dailyResetExitLeadMs':
    case 'dailyResetLoginDelayMs': return Math.max(0, Math.min(600000, value));
    case 'snapshotEdgeIntervalMs': return Math.max(MIN_SNAPSHOT_EDGE_INTERVAL_MS, value);
    default: return value;
  }
}

function environmentOption(key, env, variable) {
  const fallback = DEFAULTS[key];
  const raw = env[variable];
  switch (key) {
    case 'targetWhitelistUrl':
    case 'targetWhitelistFile': return raw ?? fallback;
    case 'sourceIps': return listEnv(raw, fallback);
    case 'combatTrajectoryCoverageMode': return trajectoryCoverageMode(raw, fallback);
    case 'wsTraceEnabled': return boolEnv(raw ?? env.GRASP_RAT_BROWSERLESS_WS_TRACE, fallback);
    case 'playerDropPickupRadiusCm':
    case 'invulnerableProfitApproachDistanceCm':
      return numberEnv(env.GRASP_RAT_BROWSERLESS_PLAYER_DROP_PICKUP_RADIUS_CM,
        numberEnv(env.GRASP_RAT_BROWSERLESS_INVULNERABLE_PROFIT_APPROACH_DISTANCE_CM, fallback));
  }
  if (typeof fallback === 'boolean') return boolEnv(raw, fallback);
  // The three optional login point numbers have a null default.
  if (typeof fallback === 'number' || fallback === null) return numericOption(key, raw, fallback);
  return raw || fallback;
}

function parseBrowserlessRunnerArgs(argv = [], env = process.env) {
  const config = { ...DEFAULTS };
  for (const [key, variable] of ENV_OPTIONS) config[key] = environmentOption(key, env, variable);
  config.userId = numberEnv(env.GRASP_RAT_BROWSERLESS_USER_ID, 0);
  config.sessionToken = env.GRASP_RAT_BROWSERLESS_SESSION_TOKEN || '';
  config.selfTest = false;
  config.help = false;
  applyCanaryProfile(config, config.canaryProfile);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (MODE_FLAGS.has(arg) || arg === '--control-mode') {
      config.controlMode = MODE_FLAGS.get(arg) || argv[++i] || config.controlMode;
      config.readOnly = config.controlMode === 'read-only';
      config.canaryProfile = '';
    } else if (arg === '--canary-profile') {
      applyCanaryProfile(config, argv[++i] || '');
    } else if (SWITCHES.has(arg)) {
      const [key, value] = SWITCHES.get(arg);
      config[key] = value;
    } else if (NUMBER_FLAGS.has(arg)) {
      const key = NUMBER_FLAGS.get(arg);
      config[key] = numericOption(key, argv[++i], config[key]);
    } else if (arg === '--data-dir') {
      config.dataDir = argv[++i] || config.dataDir;
    } else if (arg === '--log-dir') {
      config.logDir = argv[++i] || config.logDir;
    } else if (arg === '--status-host') {
      config.statusHost = argv[++i] || config.statusHost;
    } else if (arg === '--web-token') {
      config.webToken = argv[++i] || '';
    } else if (arg === '--user-id') {
      config.userId = numberEnv(argv[++i], 0);
    } else if (arg === '--session-token') {
      config.sessionToken = argv[++i] || '';
    } else if (arg === '--snapshot-path') {
      config.snapshotPath = argv[++i] || config.snapshotPath;
    } else if (arg === '--target-whitelist-url') {
      config.targetWhitelistUrl = argv[++i] ?? '';
    } else if (arg === '--target-whitelist-file') {
      config.targetWhitelistFile = argv[++i] ?? '';
    } else if (arg === '--combat-close-pressure-reserve-ms') {
      // Retired CLI accepted for compatibility; no runtime authority.
      i += 1;
    } else if (arg === '--combat-trajectory-coverage-mode') {
      config.combatTrajectoryCoverageMode = trajectoryCoverageMode(argv[++i], config.combatTrajectoryCoverageMode);
    } else if (arg === '--source-ip') {
      config.sourceIp = argv[++i] || '';
    } else if (arg === '--source-ips') {
      config.sourceIps = listEnv(argv[++i] || '', []);
    } else if (arg === '--source-ip-interface') {
      config.sourceIpInterface = String(argv[++i] || config.sourceIpInterface).trim() || config.sourceIpInterface;
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  if (!CONTROL_MODES.includes(String(config.controlMode || ''))) {
    throw new Error(`unsupported control mode: ${config.controlMode}`);
  }
  if (String(config.sourceIpInterface || '') !== DEFAULTS.sourceIpInterface) {
    throw new Error(`unsupported source IP interface: ${config.sourceIpInterface}; expected ${DEFAULTS.sourceIpInterface}`);
  }
  config.readOnly = config.controlMode === 'read-only';
  config.dataDir = path.resolve(config.dataDir);
  config.logDir = path.resolve(config.logDir || path.join(config.dataDir, 'logs'));
  config.targetWhitelistFile = config.targetWhitelistFile ? path.resolve(config.targetWhitelistFile) : '';
  config.stateFile = path.join(config.dataDir, 'state.json');
  return config;
}

function usage() {
  return [
    'Usage: node scripts/browserless-runner.js [options]',
    '',
    'Options:',
    '  --read-only              Start in read-only mode (default)',
    '  --movement-only          Enable live movement-only velocity commands; shooting remains disabled',
    '  --non-combat-profit      Enable supervised non-combat coin profit movement; shooting remains disabled',
    '  --profit-live            Enable supervised profit mode for coins, AFK targets, and opt-in active combat',
    '  --combat-dry-run         Evaluate combat target/movement/aim/fire intent without movement or shooting',
    '  --combat-live            Enable guarded live combat mode; requires --combat-enabled before shooting',
    '  --combat-enabled         Allow combat-live/profit-live combat movement and shoot commands. Default: false',
    '  --[no-]dynamic-whitelist-proximity-safety  Enable HP-scaled whitelist contact combat and low-HP exits. Default: enabled',
    '  --[no-]pre-target-incoming-dodge  Execute collision-path Dodge before a combat target exists. Default: enabled',
    '  --canary-profile <name>  read-only, movement-only, profit, combat-dry-run, or combat-live',
    '  --control-mode <mode>    read-only, movement-only, non-combat-profit, profit-live, combat-dry-run, or combat-live. Default: read-only',
    '  --dry-run                Do not connect to live game transport (default)',
    '  --live                   Disable dry-run; live transport still requires an explicit control mode',
    '  --once                   Run one bounded skeleton cycle and exit',
    '  --data-dir <dir>         State/log root. Default: data/browserless-runner',
    '  --log-dir <dir>          JSONL log root. Default: <data-dir>/logs',
    '  --status-host <host>     Status host placeholder. Default: 127.0.0.1',
    '  --status-port <port>     Status port placeholder. Default: 18767',
    '  --web-token <token>      Required later when status server is enabled',
    '  --user-id <id>           Manual session user id, usually loaded from state later',
    '  --session-token <token>  Manual session token, usually loaded from state later',
    '  --read-only-probe-ms <ms>  Read-only canary duration. Default: 30000',
    '  --frame-gap-alert-ms <ms>  Read-only canary frame-gap failure threshold. Default: 2000',
    '  --transport-health-window-ms <ms>  Active inferred frame-loss window. Default: 10000',
    '  --transport-health-active-warmup-ms <ms>  Active sampling warmup. Default: 1000',
    '  --transport-health-active-hold-ms <ms>  Keep active sampling after control quiets. Default: 2500',
    '  --transport-latency-decision-window-ms <ms>  Relative-latency P90 window. Default: 3000',
    '  --transport-latency-exit-ms <ms>  Hostile active latency P90 exit threshold. Default: 2500',
    '  --transport-latency-exit-sustain-ms <ms>  Required sustained latency breach. Default: 2000',
    '  --transport-frame-loss-exit-rate <ratio>  Hostile active inferred-loss exit ratio. Default: 0.05',
    '  --transport-frame-loss-exit-sustain-ms <ms>  Required sustained inferred-loss breach. Default: 2000',
    '  --transport-frame-loss-minimum-expected-ticks <n>  Minimum active ticks before loss exit. Default: 100',
    '  --snapshot-path <path>    Snapshot path for pre-login safety. Default: /snapshot',
    '  --target-whitelist-url <url>   Browserless target whitelist URL. Default: project config/target-whitelist.json',
    '  --target-whitelist-file <file> Local whitelist fallback. Default: ./config/target-whitelist.json',
    '  --decision-interval-ms <ms>  Dry-run decision log/status interval. Default: 1000',
    '  --loop-delay-ms <ms>    Delay before the next non-once live cycle after recoverable exit. Default: 30000',
    '  --action-settlement-recovery-max-ms <ms>  Bounded non-combat settlement recovery window (3000-30000). Default: 10000',
    '  --daily-first-login-delay-ms <ms>  Earliest UTC+8 daily first login after midnight. Default: 0',
    '  --daily-reset-exit-lead-ms <ms>  Actively leave this long before the UTC+8 day boundary; 0 disables. Default: 10000',
    '  --daily-reset-login-delay-ms <ms>  Earliest post-boundary login after the UTC+8 day boundary. Default: 10000',
    '  --login-point-safety-success-required <n>  Legacy consecutive checks when snapshot edge mode is disabled. Default: 1',
    '  --login-interval-ms <ms>  Hard minimum between successful logins; values below 60000 are clamped. Default: 60000',
    '  --login-point-safety-probe-interval-ms <ms>  Delay between those checks. Default: 30000',
    '  --[no-]snapshot-edge-enabled  Wait for a post-baseline snapshot version and evaluate it once. Default: enabled',
    '  --snapshot-edge-interval-ms <ms>  Snapshot version probe interval; values below 30000 are clamped. Default: 30000',
    '  --snapshot-edge-max-wait-ms <ms>  Maximum active edge-probe window. Default: 60000',
    '  --snapshot-edge-max-errors <n>  Consecutive edge-probe errors before backoff. Default: 3',
    '  --snapshot-edge-backoff-ms <ms>  Backoff after edge timeout/error limit. Default: 60000',
    '  --stale-self-ms <ms>      Safety stale-self threshold. Default: 3000',
    '  --stale-self-confirm-ms <ms>  Extra stale-self confirmation window before leave. Default: 2000',
    '  --no-self-grace-ms <ms>   Safety no-self grace window. Default: 3000',
    '  --stamina-exhausted-below-ms <ms>  Safety stamina floor. Default: 200',
    '  --movement-command-interval-ms <ms>  Movement velocity throttle. Default: 500',
    '  --movement-target-dead-zone-cm <cm>  Movement target stop radius. Default: 900',
    '  --movement-settlement-frames <n>  Realtime frames needed after command. Default: 2',
    '  --movement-settlement-stall-ms <ms>  Reconnect when nonzero movement makes no coordinate progress. Default: 5000',
    '  --movement-settlement-min-distance-cm <cm>  Coordinate progress needed to reset the stall timer. Default: 80',
    '  --[no-]combat-movement-stability  Apply threat-aware short combat direction settlement. Default: disabled',
    '  --[no-]combat-safe-lane-latch  Retain a robust-safe Dodge lane while the same in-flight threat field remains active. Default: enabled',
    '  --center-activity-radius-cm <cm>  Start the outside-center no-profit timer beyond this origin radius. Default: 100000',
    '  --outside-center-idle-exit-ms <ms>  Leave after waiting outside the center without profit. Default: 180000',
    '  --profit-pursuit-max-ms <ms>  Legacy no-damage pursuit diagnostic threshold. Default: 60000',
    '  --profit-pursuit-suppress-ms <ms>  Suppression cooldown after a profit pursuit is stopped. Default: 60000',
    '  --dangerous-target-cooldown-ms <ms>  Cooldown for ordinary profit against targets that forced a combat leave. Default: 900000',
    '  --profit-pursuit-min-damage-ms <ms>  Legacy no-damage diagnostic threshold. Default: 60000',
    '  --profit-pursuit-min-damage-hp <hp>  Legacy low-damage diagnostic amount. Default: 10',
    '  --profit-pursuit-soft-movement-stamina-ms <ms>  Advisory movement-stamina review threshold. Default: 100000',
    '  --profit-pursuit-hard-no-damage-ms <ms>  Advisory no-damage review threshold. Default: 180000',
    '  --profit-pursuit-hard-movement-stamina-ms <ms>  Advisory movement-stamina review threshold. Default: 300000',
    '  --profit-pursuit-pressure-cycle-ms <ms>  Advisory economic pressure-cycle threshold. Default: 60000',
    '  --combat-shoot-min-interval-ms <ms>  Legacy cadence forecast; frame slots authorize fire. Default: 500',
    '  --combat-control-interval-ms <ms>     Recompute live combat from each fresh server tick. Default: 50',
    '  --combat-close-pressure-min-range-cm <cm>  Lower bound for predictive close pressure. Default: 4500',
    '  --combat-close-pressure-max-range-cm <cm>  Upper bound for predictive close pressure. Default: 5500',
    '  --combat-frame-jitter-ms <ms>  Realtime frame jitter included in pressure range budget. Default: 50',
    '  --combat-close-pressure-hysteresis-cm <cm>  Distance hysteresis around pressure range. Default: 300',
    '  --combat-close-pressure-shoot-every-ms <ms>  Close-pressure cadence forecast. Default: 500',
    '  --combat-close-pressure-reserve-ms <ms>  Retired compatibility option; ignored',
    '  --combat-close-pressure-min-self-hp <hp>  Minimum HP for exchange continuation. Default: 60',
    '  --combat-close-pressure-max-hp-gap <hp>  Maximum target HP lead for continuation. Default: 20',
    '  --[no-]combat-loot-race-positioning  Enable low-HP high-Drop competitor positioning. Default: enabled',
    '  --combat-loot-race-min-drop <coins>  Minimum target Drop for loot-race positioning. Default: 10',
    '  --combat-loot-race-max-kill-horizon-ms <ms>  Maximum estimated lethal horizon. Default: 1200',
    '  --combat-loot-race-competitor-eta-margin-ms <ms>  Allowed competitor ETA margin. Default: 350',
    '  --combat-loot-race-min-self-hp <hp>  Minimum self HP for loot-race positioning. Default: 50',
    '  --combat-loot-race-min-own-eta-ms <ms>  Ignore already-safe own drop ETA. Default: 250',
    '  --combat-efficiency-window-ms <ms>  Explicit efficiency-window override; 0 derives the Drop-aware 9 HP window. Default: 0',
    '  --combat-efficiency-reference-damage-hp <hp>  Reference damage used to derive the efficiency window. Default: 9',
    '  --combat-efficiency-expected-damage-per-shot <hp>  Expected damage per successful shot for the derived window. Default: 3',
    '  --combat-efficiency-expected-shot-cadence-ms <ms>  Expected normal ten-frame cadence for estimates. Default: 500',
    '  --combat-efficiency-minimum-window-ms <ms>  Safety floor for the derived efficiency window. Default: 1000',
    '  --combat-efficiency-close-step-cm <cm>  Distance removed after each maintained low-efficiency window. Default: 1000',
    '  --combat-efficiency-minimum-distance-cm <cm>  Lowest forced-close goal. Default: 1000',
    '  --combat-efficiency-required-closer-ratio <ratio>  Required time share inside the closer range. Default: 0.5',
    '  --combat-efficiency-sample-gap-cap-ms <ms>  Maximum one-frame contribution to closer-range time. Default: 250',
    '  --combat-response-policy-shadow-confirm-ticks <n>  Candidate confirmations for shadow policy latch. Default: 6',
    '  --combat-response-policy-shadow-minimum-hold-ms <ms>  Minimum shadow policy hold. Default: 500',
    '  --combat-trajectory-coverage-mode <mode>  Multi-trajectory aim mode: off|shadow|live-single|live-volley. Default: live-single',
    '  --[no-]combat-evasive-aim  Enable the five-strategy evasive-opponent aim experiment. Default: enabled',
    '  --[no-]combat-evasive-aim-trigger  Allow the experiment to trigger (apply offset angles). Default: disabled',
    '  --[no-]combat-evasive-aim-early-detection  Allow strict zero-hit evasive behavior to switch before the half-window fallback. Default: enabled',
    '  --no-combat-robust-dodge  Disable robust Dodge schedule/trajectory uncertainty for rollback',
    '  --no-combat-distance-aware-dodge  Disable distance-aware Dodge rollout for rollback',
    '  --no-combat-close-band-reserve  Disable the two-shot close-band reserve for rollback',
    '  --ws-trace              Write decoded WebSocket frame/command trace to ws.jsonl',
    '  --no-ws-trace           Disable WebSocket trace logging',
    '  --ws-trace-summary-only  Log WebSocket frame summaries without decoded payloads',
    '  --ws-trace-max-payload-chars <n>  Truncate decoded WS payload JSON; 0 means full payload',
    '  --source-ip <ip>        Bind browserless HTTP/WS outbound sockets to this local source IP',
    '  --source-ips <list>     Legacy compatibility pool; new login candidates come from the enp0s6 interface',
    '  --source-ip-interface <name>  Fixed login-preflight interface; only enp0s6 is accepted',
    '  --source-ip-probe-timeout-ms <ms>  Anonymous homepage probe timeout. Default: 60000',
    '  --login-point-x <cm>      Manual login point x for canary safety',
    '  --login-point-y <cm>      Manual login point y for canary safety',
    '  --login-point-hp <hp>     Manual login point HP context for canary safety',
    '  --login-point-single-blocker-bypass-ms <ms>  Full-HP bypass after one sole blocker persists. Default: 3600000',
    '  --dynamic-profit-threshold  Enable the dynamic ordinary-profit threshold (default: true)',
    '  --no-dynamic-profit-threshold  Disable the dynamic ordinary-profit threshold',
    '  --profit-threshold-coins-per-10-stamina <n>  Reward coins per 10 stamina. Default: 1',
    '  --profit-threshold-hourly-stamina-limit <n>  Theoretical stamina burn per hour. Default: 3000',
    '  --profit-threshold-reset-reserve-ms <ms>  UTC+8 reset reserve. Default: 1000',
    '  --profit-threshold-reset-reserve-stamina <n>  Daily stamina left unburned at UTC+8 reset. Default: 0',
    '  --recovery-priority-low-hp-approach-stamina-milli <ms>  Approach budget at low HP. Default: 75000',
    '  --recovery-priority-high-hp-approach-stamina-milli <ms>  Approach budget near high HP. Default: 150000',
    '  --self-test              Run runner skeleton self-test'
  ].join('\n');
}

module.exports = {
  CANARY_PROFILES,
  DEFAULTS,
  applyCanaryProfile,
  parseBrowserlessRunnerArgs,
  usage
};
