import type { ChoiceDefinition, DelayedConsequence, DelayedConsequenceDefinition, GameState, NpcId } from "@/lib/types";

const delayedChoiceIds = new Set([
  "clinic-expand", "fever-households", "decree-clear", "letter-open-channel", "inside-channel",
  "ration-ward", "radio-facts", "night-prognosis", "priority-risk", "quarantine-protect",
  "pain-witness", "belief-stay", "messages-report", "return-names", "memory-wall",
]);


type DelayedChoiceGate = { sourceChoiceId: string; label: string };

const delayedChoiceGates: Record<string, DelayedChoiceGate> = {
  "fever-households": { sourceChoiceId: "clinic-expand", label: "\u9700\u8981\u5148\u56de\u5e94\u91cc\u5384\u4e0a\u4e00\u73ed\u7559\u4e0b\u7684\u8c03\u67e5\u538b\u529b" },
  "ward-prep-triage": { sourceChoiceId: "fever-households", label: "\u9700\u8981\u5148\u56de\u5e94\u91cc\u5384\u5e26\u56de\u7684\u63a5\u89e6\u8005\u540d\u5355" },
  "first-night-record": { sourceChoiceId: "decree-clear", label: "\u9700\u8981\u5148\u56de\u5e94\u683c\u6717\u8981\u6c42\u7559\u4e0b\u7684\u672a\u51b3\u4e8b\u9879" },
  "inside-formal": { sourceChoiceId: "letter-open-channel", label: "\u9700\u8981\u5148\u56de\u5e94\u6717\u8d1d\u5c14\u5bf9\u9012\u9001\u8def\u5f84\u7684\u8ffd\u95ee" },
  "ward-admission-complete": { sourceChoiceId: "inside-channel", label: "\u9700\u8981\u5148\u56de\u5e94\u79c1\u4e0b\u6e20\u9053\u7559\u4e0b\u7684\u98ce\u9669" },
  "stadium-facts": { sourceChoiceId: "ration-ward", label: "\u9700\u8981\u5148\u56de\u5e94\u683c\u6717\u8981\u6c42\u516c\u5f00\u914d\u7ed9\u4f9d\u636e" },
  "lockdown-routine-review": { sourceChoiceId: "radio-facts", label: "\u9700\u8981\u5148\u56de\u5e94\u5e7f\u64ad\u5f15\u53d1\u7684\u516c\u4f17\u56de\u58f0" },
  "volunteer-join": { sourceChoiceId: "priority-risk", label: "\u9700\u8981\u5148\u56de\u5e94\u96c6\u4e2d\u5206\u914d\u7559\u4e0b\u7684\u8857\u533a\u7f3a\u53e3" },
  "boundary-enforce": { sourceChoiceId: "quarantine-protect", label: "\u9700\u8981\u5148\u56de\u5e94\u5854\u9c81\u5bf9\u5fd7\u613f\u8005\u4fdd\u62a4\u7684\u8981\u6c42" },
  "otton-hearing-person": { sourceChoiceId: "pain-witness", label: "\u9700\u8981\u5148\u56de\u5e94\u5965\u901a\u8981\u6c42\u4fdd\u7559\u5177\u4f53\u75db\u82e6" },
  "hearing-open": { sourceChoiceId: "belief-stay", label: "\u9700\u8981\u5148\u56de\u5e94\u5e15\u7eb3\u5362\u7559\u4e0b\u7684\u7167\u62a4\u4e8b\u5b9e" },
  "aftershock-ward": { sourceChoiceId: "messages-report", label: "\u9700\u8981\u5148\u56de\u5e94\u8d26\u672c\u8c03\u67e5\u5e26\u6765\u7684\u540e\u7eed\u538b\u529b" },
  "family-return-contact": { sourceChoiceId: "return-names", label: "\u9700\u8981\u5148\u56de\u5e94\u6717\u8d1d\u5c14\u8981\u6c42\u516c\u5f00\u7684\u5931\u8e2a\u8005\u540d\u5355" },
  "after-monitor": { sourceChoiceId: "memory-wall", label: "\u9700\u8981\u5148\u56de\u5e94\u7eaa\u5ff5\u4e0e\u6863\u6848\u7559\u4e0b\u7684\u540e\u7eed\u8d23\u4efb" },
};

export function getDelayedChoiceGate(state: Pick<GameState, "flags">, choiceId: string): DelayedChoiceGate | undefined {
  const gate = delayedChoiceGates[choiceId];
  if (!gate) return undefined;
  if (!state.flags[`deferred_cost_${gate.sourceChoiceId}`]) return undefined;
  if (state.flags[`delayed_response_${gate.sourceChoiceId}`]) return undefined;
  return gate;
}

type AgencyDraft = Pick<DelayedConsequenceDefinition, "actorNpcId" | "actorTitle" | "actorBody" | "relationshipDeltas">;

const agencyByChoice: Record<string, AgencyDraft> = {
  "clinic-expand": { actorNpcId: "rieux", actorTitle: "\u628a\u65b0\u589e\u75c5\u4f8b\u4ea4\u7ed9\u4f60\u6838\u5bf9", actorBody: "\u91cc\u5384\u5c06\u65b0\u589e\u5730\u5740\u653e\u8fdb\u4e0b\u4e00\u73ed\u7684\u6838\u67e5\u8868\uff0c\u4e5f\u8981\u6c42\u8bca\u6240\u4e3a\u6bcf\u4e00\u9879\u8c03\u5ea6\u7559\u4e0b\u53ef\u8ffd\u6eaf\u7684\u7406\u7531\u3002", relationshipDeltas: { rieux: 3 } },
  "fever-households": { actorNpcId: "rieux", actorTitle: "\u628a\u4e24\u4e2a\u8857\u533a\u5199\u8fdb\u590d\u67e5\u540d\u5355", actorBody: "\u91cc\u5384\u6ca1\u6709\u628a\u8fd9\u6b21\u51fa\u8bca\u5f53\u6210\u5df2\u7ecf\u7ed3\u675f\uff0c\u4ed6\u628a\u540d\u5355\u7559\u7ed9\u4e0b\u4e00\u73ed\uff0c\u8981\u6c42\u91cd\u65b0\u6838\u5bf9\u63a5\u89e6\u8005\u548c\u5730\u5740\u3002", relationshipDeltas: { rieux: 2 } },
  "decree-clear": { actorNpcId: "grand", actorTitle: "\u628a\u901a\u544a\u53d8\u6210\u53ef\u56de\u8bbf\u7684\u6e05\u5355", actorBody: "\u683c\u6717\u5728\u901a\u544a\u540e\u9762\u52a0\u4e0a\u65f6\u95f4\u3001\u6765\u6e90\u548c\u56de\u8bbf\u680f\uff0c\u8ba9\u4e0b\u4e00\u6b21\u53d8\u5316\u4e0d\u4f1a\u53ea\u5269\u4e0b\u4f20\u8a00\u3002", relationshipDeltas: { grand: 2 } },
  "letter-open-channel": { actorNpcId: "rambert", actorTitle: "\u4fdd\u7559\u4e00\u6761\u53ef\u4ee5\u88ab\u8ffd\u95ee\u7684\u8def", actorBody: "\u6717\u8d1d\u5c14\u5f00\u59cb\u8bb0\u5f55\u6bcf\u4e00\u6b21\u9012\u9001\u7684\u53d1\u4ef6\u4eba\u548c\u6536\u4ef6\u4eba\uff0c\u4ed6\u4e0d\u518d\u628a\u8fd9\u6761\u7ebf\u770b\u6210\u53ea\u5c5e\u4e8e\u4e2a\u4eba\u5173\u7cfb\u7684\u79d8\u5bc6\u3002", relationshipDeltas: { rambert: 3 } },
  "inside-channel": { actorNpcId: "rambert", actorTitle: "\u8981\u6c42\u628a\u79c1\u4e0b\u9012\u9001\u5199\u8fdb\u4ea4\u63a5", actorBody: "\u6717\u8d1d\u5c14\u63a5\u4e0b\u6765\u4f1a\u81ea\u5df1\u8ffd\u95ee\u8fd9\u6761\u7ebf\u4e0a\u8fd8\u6709\u8c01\u6ca1\u6709\u88ab\u770b\u89c1\uff0c\u4ed6\u4e0d\u613f\u8ba9\u4e00\u6b21\u5e2e\u52a9\u53d8\u6210\u4e00\u4e2a\u65e0\u6cd5\u590d\u6838\u7684\u4eba\u60c5\u3002", relationshipDeltas: { rambert: 2, rieux: -1 } },
  "ration-ward": { actorNpcId: "grand", actorTitle: "\u628a\u5206\u914d\u7406\u7531\u5199\u5728\u4ed3\u95e8\u4e0a", actorBody: "\u683c\u6717\u5f00\u59cb\u6536\u96c6\u5e02\u573a\u548c\u75c5\u623f\u7684\u8d28\u8be2\uff0c\u4ed6\u8981\u6c42\u6bcf\u4e00\u6b21\u4f18\u5148\u5206\u914d\u90fd\u7559\u4e0b\u53ef\u4ee5\u88ab\u56de\u8bbf\u7684\u4f9d\u636e\u3002", relationshipDeltas: { grand: 2, rieux: 1 } },
  "radio-facts": { actorNpcId: "grand", actorTitle: "\u628a\u5e7f\u64ad\u56de\u58f0\u5f52\u8fdb\u6863\u6848", actorBody: "\u683c\u6717\u5f00\u59cb\u6574\u7406\u5e7f\u64ad\u540e\u6536\u5230\u7684\u5730\u5740\u548c\u6c42\u52a9\uff0c\u8ba9\u8fd9\u4e9b\u58f0\u97f3\u53d8\u6210\u4e0b\u4e00\u6b21\u901a\u544a\u5fc5\u987b\u56de\u5e94\u7684\u8bb0\u5f55\u3002", relationshipDeltas: { grand: 2 } },
  "night-prognosis": { actorNpcId: "rieux", actorTitle: "\u628a\u5e8a\u4f4d\u4f9d\u636e\u5e26\u8fdb\u4e0b\u4e00\u6b21\u4ea4\u73ed", actorBody: "\u91cc\u5384\u4e0d\u4f1a\u628a\u6392\u5e8a\u53ea\u5f53\u6210\u4e00\u6b21\u51b3\u5b9a\uff0c\u4ed6\u8981\u6c42\u4e0b\u4e00\u73ed\u540c\u65f6\u770b\u5230\u98ce\u9669\u548c\u88ab\u8fd9\u4e2a\u51b3\u5b9a\u7559\u4e0b\u7684\u7a7a\u4f4d\u3002", relationshipDeltas: { rieux: 2 } },
  "priority-risk": { actorNpcId: "grand", actorTitle: "\u8981\u6c42\u5176\u4ed6\u8857\u533a\u4e5f\u83b7\u5f97\u56de\u8bbf", actorBody: "\u683c\u6717\u628a\u6ca1\u6709\u88ab\u4f18\u5148\u7167\u987e\u7684\u5730\u5740\u5355\u72ec\u5217\u51fa\uff0c\u4e0b\u4e00\u73ed\u5fc5\u987b\u8bf4\u660e\u8fd9\u4e9b\u7a7a\u767d\u662f\u5982\u4f55\u88ab\u4ea4\u6362\u51fa\u6765\u7684\u3002", relationshipDeltas: { grand: 1, tarrou: 1 } },
  "quarantine-protect": { actorNpcId: "tarrou", actorTitle: "\u628a\u4f11\u606f\u548c\u9694\u79bb\u5199\u8fdb\u8f6e\u73ed\u8868", actorBody: "\u5854\u9c81\u628a\u4e00\u4e2a\u5e26\u75c5\u5fd7\u613f\u8005\u7684\u7a7a\u4f4d\u7559\u5728\u4ea4\u73ed\u8868\u4e0a\uff0c\u5e76\u5199\u6e05\u8c01\u4f1a\u66ff\u4ee3\u3001\u8c01\u4f1a\u590d\u67e5\u3002", relationshipDeltas: { tarrou: 3 } },
  "pain-witness": { actorNpcId: "otton", actorTitle: "\u8981\u6c42\u8bb0\u5f55\u4e0d\u8981\u5220\u53bb\u5b69\u5b50\u7684\u540d\u5b57", actorBody: "\u5965\u901a\u5f00\u59cb\u8ffd\u95ee\u8fd9\u4efd\u8bb0\u5f55\u8c01\u80fd\u770b\u3001\u8c01\u5fc5\u987b\u56de\u7b54\uff0c\u4ed6\u4e0d\u518d\u5141\u8bb8\u4e00\u4e2a\u5b69\u5b50\u88ab\u538b\u7f29\u6210\u4e00\u884c\u7ed3\u8bba\u3002", relationshipDeltas: { otton: 3 } },
  "belief-stay": { actorNpcId: "paneloux", actorTitle: "\u628a\u7559\u4e0b\u6765\u7684\u4e8b\u5b9e\u5e26\u8fdb\u4e0b\u4e00\u6b21\u8bb2\u8bdd", actorBody: "\u5e15\u7eb3\u5362\u4e0d\u518d\u53ea\u51c6\u5907\u62bd\u8c61\u7684\u8bf4\u660e\uff0c\u4ed6\u8981\u6c42\u5148\u8bb0\u4e0b\u81ea\u5df1\u771f\u6b63\u505a\u8fc7\u7684\u5de5\u4f5c\u548c\u89c1\u8fc7\u7684\u4eba\u3002", relationshipDeltas: { paneloux: 3 } },
  "messages-report": { actorNpcId: "grand", actorTitle: "\u628a\u8d26\u672c\u4ea4\u7ed9\u8ffd\u67e5\u7ec4", actorBody: "\u683c\u6717\u5f00\u59cb\u6309\u65e5\u671f\u548c\u53bb\u5411\u6838\u5bf9\u8d26\u672c\uff0c\u79d1\u5854\u5c14\u4e0d\u80fd\u518d\u628a\u8fd9\u4e9b\u7f3a\u53e3\u53ea\u8bf4\u6210\u4f20\u95fb\u3002", relationshipDeltas: { grand: 2, cottard: -2 } },
  "return-names": { actorNpcId: "rambert", actorTitle: "\u8bfb\u51fa\u6062\u590d\u4e4b\u524d\u8fd8\u7f3a\u5c11\u7684\u540d\u5b57", actorBody: "\u6717\u8d1d\u5c14\u5f00\u59cb\u4e3a\u6bcf\u4e00\u4efd\u5931\u8e2a\u8bb0\u5f55\u7559\u4e0b\u53ef\u4ee5\u88ab\u5ff5\u51fa\u7684\u5730\u65b9\uff0c\u4ed6\u62d2\u7edd\u8ba9\u91cd\u65b0\u5f00\u653e\u53ea\u5269\u4e0b\u4e00\u6761\u6574\u9f50\u7684\u6d88\u606f\u3002", relationshipDeltas: { rambert: 2, grand: 1 } },
  "memory-wall": { actorNpcId: "grand", actorTitle: "\u4e3a\u540d\u5b57\u548c\u65e5\u671f\u4fdd\u7559\u516c\u5f00\u4f4d\u7f6e", actorBody: "\u683c\u6717\u5c06\u7eaa\u5ff5\u5899\u548c\u516c\u5f00\u6863\u6848\u653e\u5728\u540c\u4e00\u5f20\u8868\u4e0a\uff0c\u8ba9\u6062\u590d\u4e0d\u4f1a\u53ea\u4fdd\u7559\u4e00\u4e2a\u7f8e\u5316\u8fc7\u7684\u7ed3\u8bba\u3002", relationshipDeltas: { grand: 2, tarrou: 1 } },
};

const handoverTitle = "\u884c\u52a8\u8fdb\u5165\u4e0b\u4e00\u73ed";
const handoverBody = "\u8fd9\u9879\u884c\u52a8\u5df2\u7ecf\u5b8c\u6210\uff0c\u4f46\u5b83\u5360\u7528\u7684\u65f6\u95f4\u548c\u8d44\u6e90\u4f1a\u5728\u540e\u7eed\u4ea4\u63a5\u4e2d\u88ab\u91cd\u65b0\u63d0\u8d77\u3002";
const genericActorTitle = "\u8981\u6c42\u628a\u540e\u679c\u5199\u8fdb\u4ea4\u63a5";

function inferActor(choice: ChoiceDefinition): NpcId | undefined {
  return Object.entries(choice.relationshipDeltas ?? {})
    .filter(([, value]) => typeof value === "number" && value !== 0)
    .sort(([, a], [, b]) => Math.abs(Number(b)) - Math.abs(Number(a)))[0]?.[0] as NpcId | undefined;
}

function inferredRelationshipDelta(choice: ChoiceDefinition, actorNpcId: NpcId): Partial<Record<NpcId, number>> {
  const original = choice.relationshipDeltas?.[actorNpcId] ?? 0;
  return { [actorNpcId]: original < 0 ? -1 : 1 };
}

export function getDelayedConsequenceDefinition(choice: ChoiceDefinition): DelayedConsequenceDefinition | undefined {
  const explicit = delayedChoiceIds.has(choice.id);
  const cost = choice.actionCost ?? (choice.kind === "conversation" ? 0 : 1);
  if (!explicit && (cost < 2 || choice.kind === "conversation")) return undefined;

  const deltas = choice.deltas;
  // Explicit high-stakes choices already paid their primary cost; delayed pressure adds accountability without duplicating resource depletion.
  const fallbackDelta = explicit
    ? {}
    : deltas.resources && deltas.resources < 0
      ? { resources: -1 }
      : deltas.trust && deltas.trust < 0
        ? { trust: -1 }
        : deltas.solidarity && deltas.solidarity < 0
          ? { solidarity: -1 }
          : deltas.epidemic && deltas.epidemic > 0
            ? { epidemic: 1 }
            : { resources: -1 };
  const authoredAgency = agencyByChoice[choice.id];
  const actorNpcId = authoredAgency?.actorNpcId ?? inferActor(choice);
  const actorBody = authoredAgency?.actorBody ?? (actorNpcId ? `${choice.consequence}\n\n${handoverBody}` : undefined);

  return {
    delay: explicit ? 1 : 2,
    title: explicit ? handoverTitle : "\u9ad8\u6210\u672c\u884c\u52a8\u7684\u540e\u7eed\u538b\u529b",
    body: `${choice.consequence}\n\n${handoverBody}`,
    tone: explicit ? "ochre" : "red",
    actorNpcId,
    actorTitle: authoredAgency?.actorTitle ?? (actorNpcId ? genericActorTitle : undefined),
    actorBody,
    deltas: fallbackDelta,
    relationshipDeltas: authoredAgency?.relationshipDeltas ?? (actorNpcId ? inferredRelationshipDelta(choice, actorNpcId) : undefined),
    flags: [`deferred_cost_${choice.id}`],
  };
}


export function getDelayedResponseAction(consequence: DelayedConsequence): ChoiceDefinition {
  const actorNpcId = consequence.actorNpcId;
  return {
    id: `respond-${consequence.id}`,
    label: consequence.actorTitle ?? "\u5904\u7406\u5ef6\u8fdf\u540e\u679c",
    description: consequence.actorBody ?? consequence.body,
    consequence: "\u4f60\u628a\u8fd9\u6b21\u56de\u5e94\u5199\u8fdb\u5f53\u524d\u4ea4\u63a5\uff0c\u8ba9\u4e0b\u4e00\u73ed\u77e5\u9053\u4f60\u9009\u62e9\u5982\u4f55\u627f\u62c5\u8fd9\u4e2a\u540e\u679c\u3002",
    // The response consumes the optional action slot, not another resource unit.
    deltas: { trust: 2, solidarity: 1 },
    tendencyDeltas: { truth: 1, care: 1 },
    relationshipDeltas: actorNpcId ? { [actorNpcId]: 2 } : undefined,
    flags: ["delayed_response_resolved", `delayed_response_${consequence.sourceChoiceId}`],
    actionCost: 1,
    kind: "decision",
    decision: "\u56de\u5e94\u5ef6\u8fdf\u540e\u679c\u5e76\u5b8c\u6210\u4ea4\u63a5",
  };
}
