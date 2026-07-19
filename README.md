<p align="center">
  <img src="public/images/app-icon.png" width="160" alt="奥兰纪事：封城前夜图标" />
</p>

<h1 align="center">奥兰纪事：封城前夜</h1>

<p align="center">
  一款由确定性规则驱动、以 AI 补全叙事体验的本地互动叙事游戏。
</p>

<p align="center">
  <a href="#开始使用">开始使用</a> · <a href="#核心体验">核心体验</a> · <a href="#ai-如何参与但不越界">AI 设计</a> · <a href="#项目结构">项目结构</a>
</p>

---

你是奥兰市卫生处的临时调查与联络官。城市尚未封锁，异常却已先一步抵达；你只能记录、核对、提交建议与协调行动，不能替任何人下达最终命令。

每一次选择都会消耗有限行动力，并在后续场景中通过人物态度、城市状态、线索与结局走向留下痕迹。

## 游戏界面

<p align="center">
  <img src="public/images/readme/01-desktop-launch.png" alt="桌面版启动后的本地存档界面" width="860" />
</p>

<p align="center"><sub>本地存档彼此隔离：剧情状态、NPC 对话与检索记忆不会跨存档混用。</sub></p>

<p align="center">
  <img src="public/images/readme/02-loaded-game.png" alt="载入存档后的真实游戏界面" width="860" />
</p>

<p align="center"><sub>截图均由项目桌面快捷方式实际启动后截取。</sub></p>

## 核心体验

| 模块 | 玩家实际做什么 | 系统如何反馈 |
| --- | --- | --- |
| 有限行动 | 每个子幕拥有 3 点行动力，在调查、协调与主线选择之间取舍。 | 行动力、资源、信任、团结等城市状态变化。 |
| 情境化选择 | 面对当前事件选择记录、核对、提交或介入。 | 选择会写入线索、人物关系、长期旗标与后续反应。 |
| 人物对话 | 与已解锁人物交谈，查看各自立场、状态与关系。 | 对话按人物与存档保存，并在后续场景中被检索和引用。 |
| 城市档案 | 在地图、人物、记录、关系图谱与成就页复盘进度。 | 让变化可追溯，而不是只留在一次性文本里。 |
| 多结局 | 不同的行动与关系会汇入不同的收束路径。 | 结局解释会回溯关键决定、可信任人物与破裂关系。 |

## AI 如何参与，但不越界

这不是由模型接管的文字生成器。游戏将“可玩性”和“生成性”明确拆开：

```mermaid
flowchart LR
    P[玩家选择] --> E[确定性游戏引擎]
    E --> S[行动力、线索、关系、旗标、结局]
    S --> C[场景与状态上下文]
    B[书籍背景 RAG] --> C
    M[NPC 分层记忆] --> C
    C --> L[本地或云端兼容 LLM]
    L --> N[NPC 对话 / 城市纪事 / 叙事补全]
    N --> P
```

- **规则层负责结果。**行动力、剧情推进、解锁条件、人物状态、延迟后果与结局均由 `lib/game-engine.ts` 决定；模型无法修改这些状态。
- **RAG 提供依据。**`lib/rag.ts` 会优先进行向量语义检索，在嵌入服务不可用时回退到关键词检索，为生成内容补充相关的背景片段。
- **记忆保持连续。**`lib/memory-retrieval.ts` 与 SQLite 存储按长期、关系、章节、短期等层级组织 NPC 记忆，并结合时间衰减与相关度进行检索。
- **生成受约束且可降级。**NPC 对话与城市纪事接口会传入场景、线索、关系和已发生的选择，并采用结构化输出、长度限制与失败回退，保证模型服务异常时不阻塞主线。

## 开始使用

### 环境要求

- Node.js 22 或更高版本（项目使用 `node:sqlite`）。
- Windows 10/11；桌面版使用 Electron。
- 可选：兼容 OpenAI API 的本地或云端模型服务，用于 NPC 对话、城市纪事与叙事补全。

### 安装依赖

```powershell
git clone <your-repository-url>
cd booking-game
npm install
Copy-Item .env.example .env.local
```

在 `.env.local` 中按所使用的推理服务设置 `AI_BASE_URL`、`AI_MODEL` 与 `AI_API_KEY`。默认示例面向 LM Studio 的本地 OpenAI 兼容接口；也可在游戏内“模型 API 配置”中保存运行时配置。

### 网页预览

```powershell
npm run build
npm run start -- --hostname 127.0.0.1 --port 3010
```

浏览器访问 `http://127.0.0.1:3010`。

### Windows 桌面版

```powershell
npm run desktop
```

桌面壳会启动本地网页服务并打开 Electron 窗口。也可以使用已创建的桌面快捷方式 **“奥兰纪事：封城前夜”** 启动。

> 语音输入为可选能力，但桌面启动脚本会检查本地 ASR 服务。若未配置对应的 ASR 模型或运行环境，建议先使用上方的网页预览方式体验主流程。

## 开发与验证

```powershell
# TypeScript 类型检查
npm run typecheck

# 路线、关键选择和结局可达性审计
npm run audit:routes

# 重建书籍背景的 RAG 索引
npm run rag:index
```

`audit:routes` 用于检查主线选择、延迟后果及结局路线，避免叙事内容扩展后出现无法推进或无法到达的状态。

## 项目结构

```text
app/                    Next.js 页面与 API 路由
components/game/        游戏壳、叙事、地图、档案、对话与结局 UI
content/                场景、角色、选择、反馈、RAG 文本与叙事配置
lib/game-engine.ts      确定性状态机、行动力、选择与结局规则
lib/rag.ts              书籍背景检索与关键词回退
lib/memory-retrieval.ts NPC 分层记忆检索与排序
lib/local-database.ts   SQLite 存档、记忆与嵌入缓存
desktop/                Electron 桌面启动壳
scripts/                路线审计、RAG 索引与本地辅助脚本
public/                 角色、地点、场景、音频和 README 图片资源
```

## 数据与隐私

- 存档、NPC 记忆和运行时模型配置保存在本机 SQLite 数据库中。
- `.env.local` 可能包含 API Key，不应提交到版本库或发送给他人。
- 使用外部模型服务时，请自行确认服务端的数据处理与隐私策略。

## 创作说明

本项目以瘟疫城市叙事为灵感进行原创互动改写，用于技术探索与叙事游戏原型开发；请勿将其中的本地模型、素材或配置直接用于未获授权的商业发布。
