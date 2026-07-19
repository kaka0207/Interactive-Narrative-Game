const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const typescript = require("typescript");

const root = path.resolve(__dirname, "..");
const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function resolveFilename(request, parent, isMain, options) {
  if (request.startsWith("@/")) return originalResolveFilename(path.join(root, request.slice(2)), parent, isMain, options);
  return originalResolveFilename(request, parent, isMain, options);
};

for (const extension of [".ts", ".tsx"]) {
  require.extensions[extension] = (module, filename) => {
    const source = fs.readFileSync(filename, "utf8");
    const output = typescript.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: typescript.ModuleKind.CommonJS,
        moduleResolution: typescript.ModuleResolutionKind.NodeJs,
        target: typescript.ScriptTarget.ES2022,
        jsx: typescript.JsxEmit.ReactJSX,
        esModuleInterop: true,
        resolveJsonModule: true,
        allowSyntheticDefaultImports: true,
      },
    });
    module._compile(output.outputText, filename);
  };
}

const engine = require(path.join(root, "lib", "game-engine.ts"));
const { storyScenes } = require(path.join(root, "content", "orlan-v1-registry.ts"));
const { getDailyActions } = require(path.join(root, "content", "orlan-daily-actions.ts"));
const { interludeById } = require(path.join(root, "content", "orlan-interludes.ts"));
const { getDelayedChoiceGate } = require(path.join(root, "content", "orlan-delayed-consequences.ts"));

const clone = (value) => JSON.parse(JSON.stringify(value));
const modes = {
  truth: { tendencies: { truth: 5 }, stats: { honesty: 2, trust: 1, epidemic: -1 }, relationships: { rieux: 1, grand: 1, castel: 1 } },
  care: { tendencies: { care: 5 }, stats: { solidarity: 3, epidemic: -2 }, relationships: { rieux: 1, tarrou: 1, paneloux: 1 } },
  order: { tendencies: { order: 5 }, stats: { resources: 2, trust: 1, epidemic: -1 }, relationships: { grand: 1 } },
  freedom: { tendencies: { freedom: 5 }, stats: { trust: -1, solidarity: 1 }, relationships: { rambert: 2 } },
  concealment: { tendencies: { order: 3, truth: -4 }, stats: { honesty: -3, trust: -2, epidemic: 2 }, relationships: { cottard: 1 } },
};

function scoreChoice(choice, modeName, state) {
  const weights = modes[modeName];
  let score = 0;
  for (const [key, weight] of Object.entries(weights.tendencies)) score += (choice.tendencyDeltas?.[key] ?? 0) * weight;
  for (const [key, weight] of Object.entries(weights.stats)) score += (choice.deltas?.[key] ?? 0) * weight;
  for (const [key, weight] of Object.entries(weights.relationships)) score += (choice.relationshipDeltas?.[key] ?? 0) * weight;
  if (modeName === "freedom" && choice.id.includes("rambert")) score += choice.id.includes("leave") ? 16 : 4;
  if (modeName === "care" && ["memory-wall", "after-monitor", "quarantine-protect", "belief-stay"].includes(choice.id)) score += 10;
  if (modeName === "truth" && ["decree-clear", "radio-facts", "pain-witness", "report-stamp"].includes(choice.id)) score += 10;
  if (modeName === "concealment" && ["radio-calm", "decree-soft", "memory-archive", "return-routine"].includes(choice.id)) score += 10;
  const deltas = choice.deltas ?? {};
  if ((deltas.resources ?? 0) < 0) score += (deltas.resources ?? 0) * (state.stats.resources < 30 ? 8 : 3);
  if ((deltas.epidemic ?? 0) > 0) score -= (deltas.epidemic ?? 0) * (state.stats.epidemic > 60 ? 8 : 3);
  if (state.stats.resources < 25 && (deltas.resources ?? 0) < 0) score += (deltas.resources ?? 0) * 6;
  if (state.stats.epidemic > 65 && (deltas.epidemic ?? 0) > 0) score -= (deltas.epidemic ?? 0) * 6;
  if (state.stats.trust < 35 && (deltas.trust ?? 0) < 0) score += (deltas.trust ?? 0) * 5;
  if (state.stats.solidarity < 25 && (deltas.solidarity ?? 0) < 0) score += (deltas.solidarity ?? 0) * 4;
  if (engine.getChoiceActionCost(choice) >= 2 && state.stats.resources < 18) score -= 8;
  return score;
}

function chooseAvailable(state, choices, modeName) {
  const available = choices.filter((choice) => engine.getChoiceAvailability(state, choice).available);
  if (available.length === 0) return { choice: undefined, available, all: choices };
  const ranked = available.map((choice, index) => ({ choice, index, score: scoreChoice(choice, modeName, state) }))
    .sort((left, right) => right.score - left.score || left.index - right.index);
  return { choice: ranked[0].choice, available, all: choices };
}

function chooseInterlude(interlude, modeName) {
  return [...interlude.choices].sort((left, right) => scoreChoice(right, modeName, { stats: { resources: 50, epidemic: 20, trust: 50, solidarity: 40 } }) - scoreChoice(left, modeName, { stats: { resources: 50, epidemic: 20, trust: 50, solidarity: 40 } }))[0];
}

function maybeUseDailySupport(state, modeName, shouldRespond, events) {
  if (state.optionalActionUsed || state.currentDayChoiceId) return state;
  const actions = getDailyActions(state);
  const response = actions.find((choice) => choice.id.startsWith("respond-"));
  if (shouldRespond && response && engine.getOptionalActionAvailability(state, response).available) {
    const result = engine.applyDailyAction(state, response);
    events.push({ type: "delayed-response", day: state.day, choiceId: response.id });
    return result.state;
  }
  const candidates = actions.filter((choice) => !choice.id.startsWith("respond-") && engine.getOptionalActionAvailability(state, choice).available);
  if (candidates.length === 0) return state;
  const ranked = candidates.map((choice, index) => {
    const deltas = choice.deltas ?? {};
    let score = (deltas.resources ?? 0) * 8 - (deltas.epidemic ?? 0) * 5 + (deltas.trust ?? 0) * 2 + (deltas.solidarity ?? 0) * 2;
    if (state.stats.resources < 30) score += (deltas.resources ?? 0) * 8;
    if (state.stats.epidemic > 70) score -= (deltas.epidemic ?? 0) * 7;
    if (engine.getChoiceActionCost(choice) >= 2) score -= 5;
    if (modeName === "care") score += (deltas.solidarity ?? 0) * 2;
    if (modeName === "truth") score += (deltas.honesty ?? 0) * 2;
    return { choice, index, score };
  }).sort((left, right) => right.score - left.score || left.index - right.index);
  if (ranked[0].score <= 0) return state;
  const result = engine.applyDailyAction(state, ranked[0].choice);
  events.push({ type: "daily-support", day: state.day, choiceId: ranked[0].choice.id });
  return result.state;
}

function maybeResolveDelayedResponse(state, shouldRespond, events) {
  return maybeUseDailySupport(state, "truth", shouldRespond, events);
}

function simulateRoute(name, modeName, shouldRespond = true) {
  let state = clone(engine.initialGameState);
  state.phase = "playing";
  const events = [];
  const failures = [];
  const seen = new Map();
  let guard = 0;

  while (state.phase === "playing" && guard++ < 320) {
    const marker = `${state.day}:${state.scene}:${state.currentDayChoiceId ?? "open"}:${state.activeInterlude ?? "none"}:${state.activeMicroScene?.id ?? "none"}`;
    const visits = (seen.get(marker) ?? 0) + 1;
    seen.set(marker, visits);
    if (visits > 4) {
      failures.push(`检测到可能的循环：${marker}`);
      break;
    }

    if (state.activeMicroScene) {
      state = engine.dismissMicroScene(state);
      events.push({ type: "micro-scene-dismissed", day: state.day });
      continue;
    }
    if (state.activeInterlude) {
      const interlude = interludeById[state.activeInterlude];
      if (!interlude) {
        failures.push(`找不到插曲：${state.activeInterlude}`);
        break;
      }
      const selected = chooseInterlude(interlude, modeName);
      state = engine.resolveInterlude(state, selected.id);
      events.push({ type: "interlude", day: state.day, choiceId: selected.id });
      continue;
    }

    state = maybeUseDailySupport(state, modeName, shouldRespond, events);
    if (state.currentDayChoiceId) {
      const beforeDay = state.day;
      const beforeScene = state.scene;
      state = engine.endDay(state);
      if (state.lastSettlement && state.phase === "playing") state = engine.dismissSettlement(state);
      events.push({ type: "advance", fromDay: beforeDay, fromScene: beforeScene, toDay: state.day, toScene: state.scene });
      continue;
    }

    const scene = storyScenes[state.scene];
    const choices = scene?.choices ?? [];
    const gateLocked = choices.filter((choice) => Boolean(getDelayedChoiceGate(state, choice.id)));
    if (gateLocked.length > 0) events.push({ type: "gate-block", day: state.day, scene: state.scene, choiceIds: gateLocked.map((choice) => choice.id) });
    const selected = chooseAvailable(state, choices, modeName);
    if (!selected.choice) {
      failures.push(`${state.day}日 ${state.scene} 没有可用主线选择（全部选项 ${selected.all.length} 个，当前可用 ${selected.available.length} 个）`);
      break;
    }
    const availability = engine.getChoiceAvailability(state, selected.choice);
    if (!availability.available) {
      failures.push(`${selected.choice.id} 被错误判定为不可用：${availability.reasons.join("；")}`);
      break;
    }
    const result = engine.applyChoice(state, selected.choice);
    state = result.state;
    events.push({ type: "choice", day: state.day, scene: state.scene, choiceId: selected.choice.id, actionCost: engine.getChoiceActionCost(selected.choice) });
  }

  if (guard >= 320) failures.push("超过 320 个引擎步，可能存在推进死循环");
  const finalNpcStates = engine.getFinalNpcStates(state);
  const gateBlocks = events.filter((event) => event.type === "gate-block").length;
  return {
    name,
    mode: modeName,
    respondToDelayedConsequences: shouldRespond,
    phase: state.phase,
    day: state.day,
    scene: state.scene,
    ending: state.phase === "ended" ? engine.getEndingKey(state) : undefined,
    gameOverReason: state.gameOverReason,
    decisions: state.decisions.length,
    choiceIds: events.filter((event) => event.type === "choice").map((event) => event.choiceId),
    delayedResponses: events.filter((event) => event.type === "delayed-response").length,
    dailySupports: events.filter((event) => event.type === "daily-support").length,
    dailySupportIds: events.filter((event) => event.type === "daily-support").map((event) => event.choiceId),
    delayedResponseIds: events.filter((event) => event.type === "delayed-response").map((event) => event.choiceId),
    pendingConsequences: state.pendingConsequences.length,
    gateBlocks,
    stats: { epidemic: state.stats.epidemic, trust: state.stats.trust, resources: state.stats.resources, solidarity: state.stats.solidarity, honesty: state.stats.honesty },
    tendencies: { ...state.tendencies },
    flags: Object.keys(state.flags).filter((flag) => state.flags[flag]),
    relationships: { ...state.relationships },
    npcStatuses: Object.fromEntries(Object.entries(finalNpcStates).map(([id, npc]) => [id, npc.status])),
    npcFates: Object.fromEntries(Object.entries(engine.getFinalNpcFates(state)).map(([id, fate]) => [id, fate.outcome])),
    endingExplanation: (() => { const explanation = engine.getEndingExplanation(state); return { coreRelations: explanation.coreRelations.length, trustedNpcs: explanation.trustedNpcs.length, brokenNetworks: explanation.brokenNetworks.length, decisiveChoices: explanation.decisiveChoices.length }; })(),
    failures,
  };
}


function probeEndingStates() {
  const make = (overrides) => {
    const state = clone(engine.initialGameState);
    state.phase = "ended";
    state.day = 50;
    state.stats = { ...state.stats, epidemic: 40, trust: 60, resources: 55, solidarity: 55, honesty: 60, ...overrides.stats };
    state.tendencies = { ...state.tendencies, ...overrides.tendencies };
    state.relationships = { ...state.relationships, ...overrides.relationships };
    state.flags = { ...state.flags, ...overrides.flags };
    state.npcStates = { ...state.npcStates, ...overrides.npcStates };
    return engine.getEndingKey(state);
  };
  return {
    early: make({ stats: { epidemic: 30, trust: 80, honesty: 80 }, tendencies: { truth: 60 }, relationships: { rieux: 20, castel: 15 } }),
    silent: make({ stats: { epidemic: 50, trust: 60, resources: 65, honesty: 75 }, tendencies: { order: 85 }, relationships: { grand: 20 } }),
    late: make({ stats: { epidemic: 80, trust: 30 }, relationships: { rieux: 10, castel: 8 } }),
    solidarity: make({ stats: { epidemic: 50, trust: 60, solidarity: 70 }, tendencies: { care: 40 }, relationships: { tarrou: 25, rieux: 20 }, flags: { surveillance_kept: true } }),
    departure: make({ stats: { trust: 60 }, tendencies: { freedom: 40 }, relationships: { rambert: 20 }, flags: { rambert_left_by_choice: true } }),
    memory: make({ stats: { solidarity: 70 }, tendencies: { care: 70 }, relationships: { grand: 20 }, flags: { public_memorial: true } }),
    unresolved: make({ stats: { honesty: 40 }, tendencies: { care: 10 }, npcStates: { paneloux: { status: "ill", alive: true, available: true } } }),
  };
}

function probeNpcFates() {
  const make = (overrides = {}) => {
    const state = clone(engine.initialGameState);
    state.stats = { ...state.stats, ...overrides.stats };
    state.tendencies = { ...state.tendencies, ...overrides.tendencies };
    state.relationships = { ...state.relationships, ...overrides.relationships };
    state.npcStates = { ...state.npcStates, ...overrides.npcStates };
    return engine.getFinalNpcFates(state);
  };
  return {
    continue: make({ relationships: { rieux: 25 } }).rieux.outcome,
    distant: make({ relationships: { rieux: 0 } }).rieux.outcome,
    withdrawn: make({ relationships: { grand: -15 } }).grand.outcome,
    ill_recorded: make({ npcStates: { paneloux: { status: "ill", alive: true, available: true } } }).paneloux.outcome,
    dead: make({ npcStates: { tarrou: { status: "dead", alive: false, available: false } } }).tarrou.outcome,
    investigated: make({ stats: { honesty: 60 }, relationships: { otton: -15 } }).otton.outcome,
  };
}

const routes = [
  simulateRoute("truth-route", "truth"),
  simulateRoute("care-route", "care"),
  simulateRoute("order-route", "order"),
  simulateRoute("freedom-route", "freedom"),
  simulateRoute("truth-without-response", "truth", false),
  simulateRoute("concealment-with-response", "concealment", true),
];

const endingProbes = probeEndingStates();
const npcFateProbes = probeNpcFates();
const endingSet = new Set(routes.map((route) => route.ending).filter(Boolean));
const probedEndings = new Set(Object.values(endingProbes));
const failures = routes.flatMap((route) => route.failures.map((failure) => `${route.name}: ${failure}`));
const noResponseRoute = routes.find((route) => route.name === "truth-without-response");
if (!noResponseRoute || noResponseRoute.gateBlocks < 1) failures.push("no-response route must encounter at least one delayed gate block");
if (probedEndings.size !== 7) failures.push(`ending probes covered ${probedEndings.size} endings; expected 7`);
if (new Set(Object.values(npcFateProbes)).size !== 6) failures.push(`NPC fate probes covered ${new Set(Object.values(npcFateProbes)).size} outcomes; expected 6`);
const sustainableRouteNames = ["truth-route", "care-route", "order-route", "freedom-route"];
const completedSustainableRoutes = routes.filter((route) => sustainableRouteNames.includes(route.name) && route.phase === "ended").map((route) => route.name);
const missingSustainableRoutes = sustainableRouteNames.filter((name) => !completedSustainableRoutes.includes(name));
if (missingSustainableRoutes.length > 0) failures.push(`sustainable routes did not reach the epilogue: ${missingSustainableRoutes.join(", ")}`);
const missingEndingExplanations = routes.filter((route) => route.phase === "ended" && (route.endingExplanation.coreRelations < 1 || route.endingExplanation.brokenNetworks < 1 || route.endingExplanation.decisiveChoices < 1)).map((route) => route.name);
if (missingEndingExplanations.length > 0) failures.push(`ended routes missing explanation evidence: ${missingEndingExplanations.join(", ")}`);
const expectedRouteEndings = { "truth-route": "late", "care-route": "memory", "order-route": "silent", "freedom-route": "departure" };
for (const [routeName, expectedEnding] of Object.entries(expectedRouteEndings)) {
  const route = routes.find((item) => item.name === routeName);
  if (!route || route.ending !== expectedEnding) failures.push(`${routeName} expected ${expectedEnding}, got ${route?.ending ?? "no ending"}`);
}

console.log(JSON.stringify({
  ok: failures.length === 0,
  endings: [...endingSet],
  endingProbes,
  npcFateProbes,
  probedEndings: [...probedEndings],
  completedSustainableRoutes,
  routes,
  failures,
}, null, 2));
if (failures.length > 0) process.exitCode = 1;
