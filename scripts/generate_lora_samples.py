from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PLAN_PATH = ROOT / "content" / "rag" / "scene-day-plans.json"
OUT_PATH = ROOT / "example" / "gemma4_lora_samples.jsonl"
SCENE_FILES = [
    ROOT / "content" / "orlan-story.ts",
    ROOT / "content" / "orlan-v1-extension.ts",
    ROOT / "content" / "orlan-v1-interludes.ts",
    ROOT / "content" / "orlan-branch-scenes.ts",
    ROOT / "content" / "orlan-subact-scenes.ts",
]

SYSTEM_PROMPT = (
    "你是《奥兰纪事：封城前夜》的叙事助手。根据原文证据、当前剧情和游戏规则回答。"
    "保持克制、具体、带有记录感；不要显示内部检索字段或程序字段，不要擅自修改 AP、状态、旗标、结局或既定剧情。"
)

NPC_NAMES = {
    "rieux": "里厄",
    "tarrou": "塔鲁",
    "grand": "格朗",
    "cottard": "科塔尔",
    "rambert": "朗贝尔",
    "paneloux": "帕纳卢",
    "otton": "奥通",
    "castel": "卡斯泰尔",
}

NPC_VOICE = {
    "rieux": "里厄先核对记录，不急着给出安慰",
    "tarrou": "塔鲁把问题推回责任和边界，不把行动包装成英雄故事",
    "grand": "格朗重新核对日期、姓名和去向，担心一句含糊的话留下缺口",
    "rambert": "朗贝尔先想到城外等待他的人，却也开始看见留下意味着什么",
    "paneloux": "帕纳卢停顿下来，不再用抽象解释替具体的人作结论",
    "otton": "奥通仍然从程序开始，但孩子和病房里的具体痛苦让他无法只谈程序",
    "castel": "卡斯泰尔指向证据和下一步，不把暂时有效说成永远安全",
    "cottard": "科塔尔绕开正面回答，用轻松口气掩盖自己从混乱中得到的安全感",
}

PART_CONTEXT = {
    "part-1": (
        "第一部借用了《鼠疫》从日常秩序写起的方式：奥兰先以住宅、市场、诊所和行政数字出现，"
        "危险通过死鼠、发热和没人愿意命名的异常进入。奥兰是法属阿尔及利亚的滨海城市；"
        "这里的疫情是文学和游戏中的虚构叙事，不应被当作一份逐日历史报告。"
    ),
    "part-2": (
        "第二部把封城写成具体的制度经验：城门、信件、病房、配给和广播共同决定谁能通行、"
        "谁能被看见、谁只能等待。它承接了殖民行政城市的背景，但游戏中的人物关系和事件是剧情化重构，"
        "不能把任何一幕直接等同于一条历史档案。"
    ),
    "part-3": (
        "第三部用漫长的夏季和重复的卫生劳动表现风险如何消耗人的耐力，也让志愿队和交班制度成为共同责任的形式。"
        "北非确有霍乱、鼠疫等公共卫生历史经验，但这只能说明作品有现实语境，不能据此把小说疫情当成一场完整的史实复演。"
    ),
    "part-4": (
        "第四部把宗教解释、行政程序、志愿行动和具体的病痛放在同一张桌上。战争与占领寓言是《鼠疫》的重要阅读路径，"
        "但理解这一幕时，仍应先看人物做了什么、谁承担了后果，而不要用单一寓言替代剧情本身。"
    ),
    "part-5": (
        "第五部保留了《鼠疫》式的警惕：好转和重新开放并不等于遗忘，城市必须决定如何留下名字、失败和责任。"
        "小说于1947年出版，写作跨越战争年代；本游戏把这种历史余波转成档案、记忆和下一次行动的选择，"
        "不声称还原某一场真实疫情。"
    ),
}

PART_RULE = {
    "part-1": "此时危险还没有被正式命名，玩家的第一责任是把可观察的细节留下，而不是抢先宣布结论。",
    "part-2": "封城把私人生活变成制度问题，任何决定都同时影响通行、信息和照护。",
    "part-3": "持续的风险让资源与人的耐力成为同一张表上的项目，短期效率不能自动代表长期负责。",
    "part-4": "这一幕追问的不是谁说得更有道理，而是谁愿意对具体的人和后果负责。",
    "part-5": "好转不抹去缺口；记录如何留下，会影响下一次判断和城市是否真的学会照护。",
}


def matching(text: str, start: int, opener: str, closer: str) -> int:
    depth = 0
    in_string = False
    escaped = False
    for i in range(start, len(text)):
        char = text[i]
        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_string = False
            continue
        if char == '"':
            in_string = True
        elif char == opener:
            depth += 1
        elif char == closer:
            depth -= 1
            if depth == 0:
                return i
    raise ValueError(f"unclosed {opener}{closer} block")


def balanced_block(text: str, start: int) -> str:
    opener = text[start]
    closer = {"{": "}", "[": "]"}[opener]
    end = matching(text, start, opener, closer)
    return text[start : end + 1]


def top_level_objects(array_block: str) -> list[str]:
    inner = array_block[1:-1]
    result: list[str] = []
    depth = 0
    start = None
    in_string = False
    escaped = False
    for i, char in enumerate(inner):
        if in_string:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_string = False
            continue
        if char == '"':
            in_string = True
        elif char == "{":
            if depth == 0:
                start = i
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0 and start is not None:
                result.append(inner[start : i + 1])
                start = None
    return result


def decode_ts_string(raw: str) -> str:
    return json.loads('"' + raw + '"')


def quoted(block: str, field: str, default: str = "") -> str:
    match = re.search(rf"\b{re.escape(field)}\s*:\s*\"((?:\\.|[^\"])*)\"", block)
    return decode_ts_string(match.group(1)) if match else default


def parse_choice_object(block: str) -> dict[str, str]:
    return {
        "id": quoted(block, "id"),
        "label": quoted(block, "label"),
        "description": quoted(block, "description"),
        "decision": quoted(block, "decision"),
        "consequence": quoted(block, "consequence"),
    }


def parse_choice_arrays(texts: list[str]) -> dict[str, list[dict[str, str]]]:
    arrays: dict[str, list[dict[str, str]]] = {}
    for text in texts:
        for match in re.finditer(r"const\s+(\w+Choices)\b[^=]*=\s*\[", text):
            array = balanced_block(text, text.find("[", match.start()))
            arrays[match.group(1)] = [
                choice
                for choice in (parse_choice_object(obj) for obj in top_level_objects(array))
                if choice["id"] and choice["label"]
            ]
    return arrays


def find_scene_block(text: str, scene_id: str) -> str | None:
    marker = f'"{scene_id}"'
    start = text.find(marker)
    while start >= 0:
        brace = text.find("{", start, start + 120)
        if brace >= 0:
            return balanced_block(text, brace)
        start = text.find(marker, start + len(marker))
    return None


def parse_scene(texts: list[str], arrays: dict[str, list[dict[str, str]]], scene_id: str) -> dict[str, Any]:
    block = None
    for text in texts:
        candidate = find_scene_block(text, scene_id)
        if candidate is not None and "title:" in candidate and "body:" in candidate:
            block = candidate
            break
    if block is None:
        raise ValueError(f"scene not found: {scene_id}")

    choices: list[dict[str, str]] = []
    choice_match = re.search(r"\bchoices\s*:\s*(\[|\w+Choices)", block)
    if choice_match and choice_match.group(1) == "[":
        array = balanced_block(block, block.find("[", choice_match.start()))
        choices = [
            choice
            for choice in (parse_choice_object(obj) for obj in top_level_objects(array))
            if choice["id"] and choice["label"]
        ]
    elif choice_match:
        choices = arrays.get(choice_match.group(1), [])

    dialogue_text = ""
    dialogue_speaker = ""
    dialogue_npc = ""
    dialogue_match = re.search(r"\bdialogue\s*:\s*\{", block)
    if dialogue_match:
        dialogue = balanced_block(block, block.find("{", dialogue_match.start()))
        dialogue_text = quoted(dialogue, "text")
        dialogue_speaker = quoted(dialogue, "speaker")
        dialogue_npc = quoted(dialogue, "npcId")

    return {
        "id": scene_id,
        "chapter_id": quoted(block, "chapterId"),
        "date": quoted(block, "date"),
        "title": quoted(block, "title"),
        "location": quoted(block, "location"),
        "body": quoted(block, "body"),
        "dialogue": {
            "speaker": dialogue_speaker,
            "npc_id": dialogue_npc,
            "text": dialogue_text,
        },
        "choices": choices,
    }


def compact(text: str, limit: int = 420) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return text
    sentences = re.split(r"(?<=[。！？])", text)
    result = ""
    for sentence in sentences:
        if not sentence:
            continue
        if len(result) + len(sentence) > limit:
            break
        result += sentence
    return result or text[:limit].rstrip("，。；") + "。"


def choice_summary(choice: dict[str, str]) -> str:
    description = choice["description"] or "把这条路线交给当前情境判断。"
    consequence = choice["consequence"] or "它会留下与其他选择不同的后续反应。"
    return f"“{choice['label']}”：{description}结果是，{consequence}"


def make_fact_sample(scene: dict[str, Any], plan: dict[str, Any], index: int) -> dict[str, Any]:
    body = compact(scene["body"])
    user_prompts = [
        f"请用两三句话说明【{scene['title']}】发生了什么，以及玩家为什么不能急着下结论。",
        f"【{scene['title']}】的关键证据和矛盾是什么？请按当前剧情回答，不要补写原作没有的事件。",
        f"把【{scene['title']}】整理成一条供后续行动参考的记录，保留人物、地点和风险变化。",
        f"如果玩家刚进入【{scene['title']}】，他最应该先注意哪一件具体的小事？为什么？",
    ]
    answer = f"【{scene['title']}】发生在{scene['date']}，地点是{scene['location']}。{body} {PART_RULE[plan['chapterId']]}"
    return make_record(scene, plan, "scene_fact", index, user_prompts[index % len(user_prompts)], answer)


def make_choice_sample(scene: dict[str, Any], plan: dict[str, Any], index: int) -> dict[str, Any]:
    choices = scene["choices"]
    if len(choices) < 2:
        raise ValueError(f"scene needs two choices: {scene['id']}")
    first = choices[index % len(choices)]
    second = choices[(index + 1) % len(choices)]
    user = (
        f"在【{scene['title']}】里，玩家在“{first['label']}”和“{second['label']}”之间犹豫。"
        "请说明两种选择分别把什么代价交给城市，不要只评价谁更正确。"
    )
    answer = (
        f"选择“{first['label']}”，重点是：{choice_summary(first)}"
        f"选择“{second['label']}”，重点是：{choice_summary(second)}"
        "两者不是简单的善恶题，而是把代价放在不同位置：前者更优先处理眼前的"
        "人或秩序，后者则改变信息、资源、信任或后续行动的分配。回答时应把可见结果和延迟反应一起记住。"
    )
    return make_record(scene, plan, "choice_tradeoff", index, user, answer)


def make_npc_sample(scene: dict[str, Any], plan: dict[str, Any], index: int) -> dict[str, Any]:
    npc_id = scene["dialogue"]["npc_id"] or (plan.get("npcIds") or ["rieux"])[0]
    npc_name = NPC_NAMES.get(npc_id, scene["dialogue"]["speaker"] or "在场的人")
    choice = scene["choices"][index % len(scene["choices"])]
    user = (
        f"如果玩家在【{scene['title']}】中选择“{choice['label']}”，请让{npc_name}回应两三句。"
        "保持人物性格，不替他宣布城市最终结局。"
    )
    voice = NPC_VOICE.get(npc_id, "在场的人把注意力放回具体的人和下一步行动")
    lines = {
        "rieux": f"里厄把记录看了一遍：‘先把“{choice['label']}”的结果记清楚。我们现在能做的不是保证结局，而是少让一个人因为空白信息再受一次损失。’",
        "tarrou": f"塔鲁没有马上表扬：‘我不把“{choice['label']}”叫作胜利。至少边界被写下来了；现在还要确认谁来接手，谁可以停下来。’",
        "grand": f"格朗重新核对日期：‘“{choice['label']}”可以写进记录，但别只写决定。还要写谁受到影响，以及明天从哪一行继续。’",
        "rambert": f"朗贝尔沉默了一会儿：‘我知道“{choice['label']}”会让等待变得更具体。请把这次留下，否则只有我们知道城门两边各有谁在等。’",
        "paneloux": f"帕纳卢看向那张名单：‘我不能替这些人解释苦难。若要为“{choice['label']}”说话，先把他们的名字和问题放在话的前面。’",
        "otton": f"奥通问：‘“{choice['label']}”之后，哪一个孩子会被看见，谁又可能被遗漏？程序需要回答这个问题，而不只是回答是否合规。’",
        "castel": f"卡斯泰尔指向记录：‘“{choice['label']}”可以做，但先看证据。暂时有效不等于永远安全，下一次复核的时间要写在这里。’",
        "cottard": f"科塔尔笑了一下：‘你们总想把“{choice['label']}”写成有秩序的样子。也许先别急着解释，看看谁会从这个决定里得到方便。’",
    }
    answer = f"{voice}。{lines.get(npc_id, f'{npc_name}说：‘先记下“{choice["label"]}”带来的变化，再决定下一步。’')}"
    return make_record(scene, plan, "npc_voice", index, user, answer)


def make_background_or_rule_sample(scene: dict[str, Any], plan: dict[str, Any], index: int) -> dict[str, Any]:
    if index % 5 == 0:
        user = f"如果把【{scene['title']}】放进当前的子幕系统，怎样安排行动节奏，才能让选择有代价又不把信息一次做完？"
        answer = (
            "当前每个子幕提供 3 AP：主线推进通常占 1 AP，高风险或高投入的场景行动可占 2 AP，"
            "NPC 对话不消耗 AP；同一子幕最多做一次场景行动。"
            f"在【{scene['title']}】中，建议先用一次主线推进取得事实，再决定是否把 AP 投入到“{scene['choices'][0]['label']}”这类行动；"
            "行动结果应通过 NPC 反馈、城市状态或后续场景延迟显现，而不是立刻把所有答案说完。"
        )
        category = "game_rule"
    else:
        user_prompts = [
            f"【{scene['title']}】怎样连接《鼠疫》的原文和奥兰的真实历史背景？请区分文学虚构、历史语境和游戏改编。",
            f"请解释【{scene['title']}】里的事件是历史事实、原文情节，还是当前游戏的叙事重构。不要把三者混为一谈。",
            f"从真实背景看，为什么【{scene['title']}】不应只被理解成一次疾病事件？请同时谈日常生活、制度和责任。",
            f"【{scene['title']}】与战争、殖民行政或公共卫生经验有什么关系？请明确哪些是合理解读，哪些不能直接断言。",
        ]
        user = user_prompts[index % len(user_prompts)]
        answer = f"{PART_CONTEXT[plan['chapterId']]} 结合当前游戏来看，【{scene['title']}】把这种背景压缩成一次具体的观察、选择和后果；它借用原文的问题意识，却不声称逐字复述原文或还原某一件真实新闻。"
        category = "background_context"
    return make_record(scene, plan, category, index, user, answer)


def make_record(
    scene: dict[str, Any],
    plan: dict[str, Any],
    category: str,
    index: int,
    user: str,
    answer: str,
) -> dict[str, Any]:
    return {
        "id": f"{scene['id']}-{category}-{index + 1:02d}",
        "category": category,
        "scene_id": scene["id"],
        "chapter_id": plan["chapterId"],
        "day": plan["day"],
        "source_refs": plan.get("sourceRefs", []),
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user},
            {"role": "assistant", "content": answer},
        ],
    }


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    texts = [path.read_text(encoding="utf-8") for path in SCENE_FILES]
    arrays = parse_choice_arrays(texts)
    plans = json.loads(PLAN_PATH.read_text(encoding="utf-8"))
    if len(plans) != 50:
        raise ValueError(f"expected 50 scene plans, got {len(plans)}")

    records: list[dict[str, Any]] = []
    for index, plan in enumerate(plans):
        scene = parse_scene(texts, arrays, plan["sceneId"])
        records.extend(
            [
                make_fact_sample(scene, plan, index),
                make_choice_sample(scene, plan, index),
                make_npc_sample(scene, plan, index),
                make_background_or_rule_sample(scene, plan, index),
            ]
        )

    if len(records) != 200:
        raise ValueError(f"expected 200 records, got {len(records)}")
    if len({record["id"] for record in records}) != 200:
        raise ValueError("duplicate sample ids")
    for record in records:
        if len(record["messages"]) != 3:
            raise ValueError(f"invalid message count: {record['id']}")
        if any(not message["content"].strip() for message in record["messages"]):
            raise ValueError(f"empty message: {record['id']}")

    with OUT_PATH.open("w", encoding="utf-8", newline="\n") as handle:
        for record in records:
            handle.write(json.dumps(record, ensure_ascii=False) + "\n")
    print(f"wrote {len(records)} samples to {OUT_PATH}")


if __name__ == "__main__":
    main()
