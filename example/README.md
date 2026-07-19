# Gemma 4 LoRA 样本

`gemma4_lora_samples.jsonl` 包含 200 条中文多轮消息样本，每个记录包含一个 `system`、一个 `user` 和一个 `assistant` 消息，可作为 SFT/LoRA 的对话数据输入。

样本按当前 50 个子幕生成，每个子幕 4 条：

- `scene_fact`：剧情事实、地点、人物和风险变化。
- `choice_tradeoff`：选择的即时结果、长期代价和延迟反馈。
- `npc_voice`：NPC 的克制回应和人物语气。
- `background_context` / `game_rule`：原文、法属阿尔及利亚奥兰的历史语境、文学虚构边界，以及当前 3 AP 子幕规则。

来源依据为当前项目的 `content/orlan-*.ts` 场景与行动注册表、`content/rag/scene-day-plans.json` 和 `content/rag/chunks.json`。`source_refs` 只用于审计，不会出现在对话内容中。

注意：这份 JSONL 是训练样本，不是 GGUF 模型文件。LoRA 训练应使用可训练的 Hugging Face/PyTorch 基座模型；LM Studio 中的 Q4_0 GGUF 适合推理和测试适配器效果，不能直接作为标准 LoRA 训练基座。
