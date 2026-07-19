from __future__ import annotations

import json
from pathlib import Path

CHUNKS_PATH = Path("content/rag/chunks.json")
OUTPUT_PATH = Path("content/rag/day-plans.json")

DAY_SCENES = {
    1: ["p1-rats", "p1-report", "p1-street-rounds", "p1-clinic", "p1-fever", "p1-townhall", "p1-public-briefing", "p1-decree"],
    2: ["p2-gates", "p2-backchannel"],
    9: ["p2-letter", "p2-inside"],
    16: ["p2-ward"],
    23: ["p2-ration"],
    37: ["p2-stadium"],
    44: ["p2-radio"],
    51: ["p3-summer"],
    58: ["p3-night"],
    65: ["p3-dispatch"],
    71: ["p3-grand"],
    72: ["p3-priority"],
    79: ["p3-volunteers", "p3-volunteer-assembly"],
    80: ["p3-quarantine"],
    88: ["p4-panel"],
    95: ["p4-pain"],
    96: ["p4-tarrou"],
    109: ["p4-lantern"],
    110: ["p4-belief", "p4-public-hearing"],
    111: ["p4-night"],
    116: ["p4-messages"],
    130: ["p5-recede"],
    137: ["p5-return"],
    180: ["p5-opening"],
    181: ["p5-cleanup"],
    182: ["p5-memory"],
    183: ["p5-after"],
    184: ["p5-epilogue"],
}

PART_RANGES = [
    (1, 1, "part-1"),
    (2, 50, "part-2"),
    (51, 87, "part-3"),
    (88, 129, "part-4"),
    (130, 184, "part-5"),
]

ANCHOR_CHUNK_IDS = {
    "p1-rats": "part-1-003",
    "p1-report": "part-1-005",
    "p1-clinic": "part-1-013",
    "p1-fever": "part-1-022",
    "p1-townhall": "part-1-030",
    "p1-decree": "part-1-040",
    "p2-gates": "part-2-000",
    "p2-letter": "part-2-004",
    "p4-pain": "part-4-015",
    "p4-tarrou": "part-4-038",
    "p5-recede": "part-5-003",
    "p5-opening": "part-5-017",
    "p5-epilogue": "part-5-029",
}
ANCHOR_TERMS = {
    "p1-rats": ["4月16日", "死老鼠"],
    "p1-report": ["格朗", "记录"],
    "p1-street-rounds": ["出诊", "病人"],
    "p1-clinic": ["诊所", "高热"],
    "p1-fever": ["病例", "淋巴结"],
    "p1-townhall": ["省长", "会议"],
    "p1-public-briefing": ["公告", "居民"],
    "p1-decree": ["措施", "鼠疫"],
    "p2-gates": ["城门", "封锁"],
    "p2-backchannel": ["电话", "通道"],
    "p2-letter": ["朗贝尔", "信"],
    "p2-inside": ["隔离", "城门"],
    "p2-ward": ["病房", "志愿"],
    "p2-ration": ["供应", "物资"],
    "p2-stadium": ["体育场", "隔离营"],
    "p2-radio": ["广播", "数字"],
    "p3-summer": ["盛夏", "死亡"],
    "p3-night": ["夜班", "病人"],
    "p3-dispatch": ["统计", "调度"],
    "p3-grand": ["格朗", "句子"],
    "p3-priority": ["病床", "分配"],
    "p3-volunteers": ["志愿队", "塔鲁"],
    "p3-volunteer-assembly": ["志愿", "名单"],
    "p3-quarantine": ["隔离", "发热"],
    "p4-panel": ["法官", "讲道"],
    "p4-pain": ["孩子", "血清"],
    "p4-tarrou": ["塔鲁", "笔记"],
    "p4-lantern": ["秋", "灯"],
    "p4-belief": ["帕纳卢", "苦难"],
    "p4-public-hearing": ["讲道", "病房"],
    "p4-night": ["夜班", "交接"],
    "p4-messages": ["消息", "记录"],
    "p5-recede": ["退潮", "下降"],
    "p5-return": ["老鼠", "回来"],
    "p5-opening": ["城门", "开放"],
    "p5-cleanup": ["清理", "城市"],
    "p5-memory": ["塔鲁", "记忆"],
    "p5-after": ["柯塔尔", "街道"],
    "p5-epilogue": ["编年史", "鼠疫"],
}

NPC_BY_PART = {
    "part-1": ["rieux", "grand", "castel"],
    "part-2": ["rieux", "rambert", "tarrou", "grand", "cottard", "castel"],
    "part-3": ["rieux", "tarrou", "grand", "rambert", "cottard"],
    "part-4": ["rieux", "tarrou", "paneloux", "otton", "castel", "grand"],
    "part-5": ["rieux", "rambert", "grand", "cottard", "tarrou"],
}


def part_for_day(day: int) -> str:
    for start, end, part_id in PART_RANGES:
        if start <= day <= end:
            return part_id
    return "part-5"


def clean_excerpt(text: str, limit: int = 260) -> str:
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    return text[:limit].rsplit("。", 1)[0] + "。"


def choose_chunk(chunks: list[dict], part_id: str, day: int, scene_ids: list[str]) -> dict:
    pool = [chunk for chunk in chunks if chunk["partId"] == part_id]
    if not pool:
        return chunks[0]
    for scene_id in scene_ids:
        forced_id = ANCHOR_CHUNK_IDS.get(scene_id)
        forced = next((chunk for chunk in pool if chunk["id"] == forced_id), None)
        if forced:
            return forced
        for term in ANCHOR_TERMS.get(scene_id, []):
            matches = [chunk for chunk in pool if term in chunk["text"]]
            if matches:
                return matches[0]
    start = next((item[0] for item in PART_RANGES if item[2] == part_id), day)
    end = next((item[1] for item in PART_RANGES if item[2] == part_id), day)
    ratio = 0 if end == start else (day - start) / (end - start)
    usable_pool = [chunk for chunk in pool if not chunk["text"].lstrip().startswith("[")] or pool
    index = min(len(usable_pool) - 1, max(0, round(ratio * (len(usable_pool) - 1))))
    return usable_pool[index]
    return pool[index]


def period_for_day(day: int) -> str:
    if day == 1:
        return "4月16日及起始记录"
    if day <= 49:
        return "封城阶段 · 第" + str(max(1, (day - 1) // 7 + 1)) + "周"
    if day <= 87:
        return "盛夏与疫情高峰"
    if day <= 129:
        return "秋季与苦难的具体化"
    if day <= 179:
        return "冬季前夕与疫情退潮"
    return "城门重新开放后的记录"



SCENE_ORDER = [
    "p1-rats", "p1-report", "p1-street-rounds", "p1-clinic", "p1-fever", "p1-townhall", "p1-decree",
    "p2-gates", "p2-letter", "p2-inside", "p2-ward", "p2-ration", "p2-stadium", "p2-radio",
    "p3-summer", "p3-night", "p3-dispatch", "p3-grand", "p3-priority", "p3-volunteers", "p3-quarantine",
    "p4-panel", "p4-pain", "p4-tarrou", "p4-lantern", "p4-belief", "p4-night", "p4-messages",
    "p5-recede", "p5-return", "p5-opening", "p5-cleanup", "p5-memory", "p5-after", "p5-epilogue",
]
SCENE_BRANCHES = {
    "p1-townhall": ["p1-public-briefing"],
    "p2-gates": ["p2-backchannel"],
    "p3-volunteers": ["p3-volunteer-assembly"],
    "p4-belief": ["p4-public-hearing"],
}
SCENE_NPCS = {
    "p1-rats": ["rieux", "grand"],
    "p1-report": ["grand"],
    "p1-street-rounds": ["grand", "rieux"],
    "p1-clinic": ["rieux", "castel"],
    "p1-fever": ["rieux", "castel"],
    "p1-townhall": ["grand"],
    "p1-decree": ["grand", "rieux"],
    "p2-gates": ["rieux", "rambert", "grand"],
    "p2-letter": ["rambert"],
    "p2-inside": ["rambert", "rieux"],
    "p2-ward": ["rieux", "tarrou", "castel"],
    "p2-ration": ["rieux", "grand", "tarrou"],
    "p2-stadium": ["rieux", "tarrou"],
    "p2-radio": ["grand", "rambert"],
    "p3-summer": ["rieux", "grand"],
    "p3-night": ["rieux", "tarrou", "castel"],
    "p3-dispatch": ["tarrou", "grand"],
    "p3-grand": ["grand"],
    "p3-priority": ["rieux", "grand", "tarrou"],
    "p3-volunteers": ["tarrou", "rieux"],
    "p3-quarantine": ["tarrou", "castel"],
    "p4-panel": ["otton", "rieux", "castel", "paneloux"],
    "p4-pain": ["otton", "rieux", "castel"],
    "p4-tarrou": ["tarrou", "rieux"],
    "p4-lantern": ["tarrou", "grand"],
    "p4-belief": ["paneloux", "rieux"],
    "p4-night": ["rieux", "tarrou", "castel"],
    "p4-messages": ["cottard", "grand", "castel"],
    "p5-recede": ["rieux", "castel"],
    "p5-return": ["rambert", "grand"],
    "p5-opening": ["rambert", "rieux"],
    "p5-cleanup": ["grand", "tarrou"],
    "p5-memory": ["grand", "tarrou"],
    "p5-after": ["tarrou", "rieux", "cottard"],
    "p5-epilogue": ["rieux", "grand", "otton", "castel"],
}


def build_scene_day_plans(chunks: list[dict]) -> None:
    output_path = Path("content/rag/scene-day-plans.json")
    plans: list[dict] = []
    for offset, scene_id in enumerate(SCENE_ORDER):
        day = offset + 1
        part_id = "part-" + str((offset // 7) + 1)
        part_pool = [chunk for chunk in chunks if chunk["partId"] == part_id]
        local_day = offset % 7
        start = round(local_day * len(part_pool) / 7)
        end = round((local_day + 1) * len(part_pool) / 7)
        segment = part_pool[start:end] or part_pool[:1]
        anchor = choose_chunk(chunks, part_id, day, [scene_id] + SCENE_BRANCHES.get(scene_id, []))
        if anchor["id"] not in {chunk["id"] for chunk in segment}:
            segment = segment + [anchor]
        plans.append({
            "day": day,
            "partId": part_id,
            "sceneId": scene_id,
            "sceneIds": [scene_id] + SCENE_BRANCHES.get(scene_id, []),
            "sourceRefs": [{
                "chunkId": chunk["id"],
                "partId": chunk["partId"],
                "source": chunk["source"],
                "chunkIndex": chunk["chunkIndex"],
            } for chunk in segment],
            "npcIds": SCENE_NPCS[scene_id],
            "requiresChoice": True,
        })
    output_path.write_text(json.dumps(plans, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"scene-day plans built: {len(plans)} playable days; {sum(len(plan['sourceRefs']) for plan in plans)} source refs")

def main() -> None:
    chunks = json.loads(CHUNKS_PATH.read_text(encoding="utf-8"))
    build_scene_day_plans(chunks)
    print(f"scene-day plans built from {len(chunks)} RAG chunks")

if __name__ == "__main__":
    main()
