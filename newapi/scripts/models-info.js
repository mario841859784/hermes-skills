/**
 * models-info.js — 列出 New API 可用模型，并附带能力元数据
 * 上下文长度 / 最大输出长度 / 输入类型（text/image/audio/video）
 *
 * 用法: node scripts/models-info.js [--json]
 *
 * 数据源:
 *  1. New API /api/user/models (需要 env: NEWAPI_BASE_URL/NEWAPI_ACCESS_TOKEN/NEWAPI_USER_ID)
 *  2. OpenRouter 公开模型目录 https://openrouter.ai/api/v1/models (无需 key)
 *
 * 匹配规则: New API 模型 id 与 OpenRouter id 的最后一个路径段匹配
 * (deepseek-v4-flash <-> deepseek/deepseek-v4-flash)
 */

const { BASE_URL, ACCESS_TOKEN, USER_ID } = require("./env");

const OR_MODELS_URL = "https://openrouter.ai/api/v1/models";

async function main() {
  const wantJson = process.argv.includes("--json");

  // 1. 模型列表
  const res = await fetch(`${BASE_URL}/api/user/models`, {
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      "New-Api-User": USER_ID,
    },
  });
  if (res.status >= 400) {
    console.error(`New API ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  const list = (await res.json()).data;
  if (!Array.isArray(list) || list.length === 0) {
    console.error("模型列表为空（空数组或接口异常）");
    process.exit(1);
  }

  // 2. OpenRouter 元数据（公开接口，直连）
  let meta = new Map();
  try {
    const orRes = await fetch(OR_MODELS_URL, { signal: AbortSignal.timeout(20000) });
    if (orRes.ok) {
      const orData = await orRes.json();
      for (const m of orData.data || []) {
        const id = String(m.id || "");
        // 键同时注册完整 id 与末段（如 stealth/ox-alpha -> "stealth/ox-alpha" 和 "ox-alpha"）
        meta.set(id, m);
        const last = id.split("/").pop();
        if (last) meta.set(last, m);
      }
      // 别名映射：opencode 免费变体与 OpenRouter 同源模型
      // 官方确认: OpenCode Zen 文档 "Ox Alpha Free (Unlimited)" = opencode/x-preview-f-free，
      // 与 OpenRouter 的 stealth/ox-alpha 为同一模型（1M 上下文、text/image/video、免费）
      const ALIASES = {
        "ox-alpha-free": "stealth/ox-alpha",
        "x-preview-f-free": "stealth/ox-alpha",
      };
      for (const [alias, target] of Object.entries(ALIASES)) {
        const t = meta.get(target);
        if (t && !meta.has(alias)) {
          meta.set(alias, { ...t, id: `${alias} (官方确认同${target})` });
        }
      }
    } else {
      console.error(`warn: OpenRouter ${orRes.status}，元数据不可用`);
    }
  } catch (e) {
    console.error(`warn: OpenRouter 拉取失败: ${e.message}`);
  }

  const rows = list.map((id) => {
    const m = meta.get(id);
    const tp = (m && m.top_provider) || {};
    const arch = (m && m.architecture) || {};
    const ctx = m && m.context_length ? String(m.context_length) : "?";
    const maxOut =
      tp && tp.max_completion_tokens ? String(tp.max_completion_tokens) : "?";
    const inTypes = (arch && arch.input_modalities) || [];
    return {
      model: id,
      context: ctx,
      max_output: maxOut,
      input: inTypes.length ? inTypes.join(",") : "?",
      source: m ? m.id : "(未收录)",
    };
  });

  if (wantJson) {
    console.log(JSON.stringify(rows, null, 2));
    return;
  }

  // 对齐打印
  const w = (s, n) => String(s).padEnd(n).slice(0, n);
  console.log(
    `${w("模型", 34)} ${w("上下文", 12)} ${w("最大输出", 12)} ${w("输入类型", 26)} 来源`
  );
  for (const r of rows) {
    console.log(
      `${w(r.model, 34)} ${w(r.context, 12)} ${w(r.max_output, 12)} ${w(r.input, 26)} ${r.source}`
    );
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});