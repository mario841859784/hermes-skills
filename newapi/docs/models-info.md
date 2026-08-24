## Action: `models-info`

列出可用模型，并附带能力元数据（上下文长度 / 最大输出长度 / 输入类型）。

```bash
$RUNTIME "$INFO_SCRIPT"
```

其中 `INFO_SCRIPT="${SKILL_DIR}/scripts/models-info.js"`。

也可以加 `--json` 输出结构化数据，便于程序处理。

### 数据源与说明

- 模型列表来自 New API `/api/user/models`（需要环境变量，见 `docs/setup.md`）
- 元数据来自 OpenRouter 公开模型目录（https://openrouter.ai/api/v1/models，无需 key），按模型 id 末段匹配
- 若 OpenRouter 未收录某模型则显示 `?`；本地特殊变体（如 `ox-alpha-free`）按名称映射到同源模型并标注「推断自」

### 输出示例（列：模型 / 上下文 / 最大输出 / 输入类型 / 来源）

```
mimo-v2.5                   1050000  131072  text,audio,image,video  xiaomi/mimo-v2.5
deepseek-v4-flash          1048576  384000  text                    deepseek/deepseek-v4-flash
stealth/ox-alpha           1048576  131072  text,image,video        stealth/ox-alpha
```

上下文/最大输出单位为 tokens。展示为表格（列：Model ID, Context, Max Output, Input Types, Source）。