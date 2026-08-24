# hermes-skills

个人 Hermes Agent 技能（skills）汇总仓库。每个 skill 一个独立目录，结构遵循 [Hermes skill 规范](https://hermes-agent.nousresearch.com/docs)：

```
<skill-name>/
├── SKILL.md      # 技能定义（frontmatter + 指令）
├── docs/         # 操作文档
└── scripts/      # 辅助脚本
```

## 收录列表

| Skill | 说明 | 来源 |
|-------|------|------|
| [newapi](newapi/) | New API 网关管理：模型/分组/余额/令牌查询与管理，密钥安全处理（掩码、注入、执行），附 `models-info` 能力元数据查询 | [QuantumNous/skills](https://github.com/QuantumNous/skills) 官方 + 本地扩展 |

## 使用方式

将对应 skill 目录（含 SKILL.md）复制到 `~/.hermes/skills/<category>/` 下，或直接安装：

```bash
cp -r newapi ~/.hermes/skills/devops/
```

## 环境变量

各 skill 所需环境变量在其 `docs/setup.md` 中有说明。newapi 需要：

```bash
export NEWAPI_BASE_URL=https://your-newapi-instance.com
export NEWAPI_ACCESS_TOKEN=your-access-token
export NEWAPI_USER_ID=1
```

## 许可

各 skill 保留上游许可（newapi 为 MIT），本地扩展部分同 MIT。