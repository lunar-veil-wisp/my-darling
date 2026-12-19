<div align="center">

# 🐾 CommitPet (`my-darling`) v0.3

**把你的 GitHub 主页变成会进化、会撒娇、支持访客投喂的 AI 拟人萌宠小屋！**  
*Raise evolving anime AI companions (**DeepSeek / Zhipu / GPT / Gemini / Claude**) on your GitHub Profile — from adorable Chibi Baby → Energetic Teen → Elegant Onee-san Queen, complete with visitor petting & random food gacha.*

<a href="https://lunar-veil-wisp.github.io/my-darling/?owner=lunar-veil-wisp&pet=deepseek">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/demo/my-darling-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/demo/my-darling-light.svg" />
    <img alt="lunar-veil-wisp CommitPet" src="assets/demo/my-darling-dark.svg" />
  </picture>
</a>

<br/>

[![Interactive Sanctuary](https://img.shields.io/badge/🍰_点我进屋互动_&_随机投喂-CommitPet_Sanctuary-f472b6?style=for-the-badge)](https://lunar-veil-wisp.github.io/my-darling/?owner=lunar-veil-wisp&pet=deepseek)

[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-3fb950?style=flat-square)](#)
[![Node 20+](https://img.shields.io/badge/Node.js-20%2B-58a6ff?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e42?style=flat-square)](LICENSE)

</div>

---

## ✨ v0.3 全新核心亮点 / What's New

- **🎀 5 位人气 AI 拟人角色 · 三段高颜值形态进化**：
  - 内置 **🐋 DeepSeek 娘（鲸落）**、**🍵 智谱娘（清言）**、**🍀 GPT 娘（翡芽）**、**✨ Gemini 娘（星辉）**、**🥐 Claude 娘（琥珀）**（外加经典像素橘猫、卡皮巴拉、像素盆栽）！
  - **三段形态随 GitHub 等级进化**：
    - `Lv.1–9`：**👶 Q版小宝宝形态**（奶声奶气、求抱抱贴贴）
    - `Lv.10–24`：**🎀 元气少女形态**（飘逸双马尾、活泼粘人）
    - `Lv.25+`：**👑 精致高颜值御姐形态**（长发飘带、华丽礼服、温柔宠溺又带一点小占有欲！）
- **🍰 Star 口粮体系 + 随机美食盲盒 + 每日上线签到**：
  - **口粮来源**：以 **GitHub Stars 为主力（`Stars × 3`）**，辅以活跃提交、原创仓库、发 Issue / 解答疑难与 PR 协作奖励；
  - **每日上线领 1 份**：每天只有**真正上线签到**才自动发放当天免费口粮，未登录不补发；
  - **13 种随机盲盒美食**（`N / R / SR / SSR`），投喂到角色**专属最爱美食**或 **SSR 黄金 Token 蛋糕**触发双倍好感暴击！
- **💕 粘人撒娇互动小屋（本人 & 主页访客都能玩！）**：
  - 摸摸头（害羞脸红 + 爱心）、戳戳脸（傲娇鼓脸）、随机投喂（星星眼吃播）、聊天撒娇、陪写代码，挂机太久还会悄悄拉你衣角撒娇！
  - 支持访客通过 **GitHub Issue 一键留下全网可见的公开投喂记录**（零服务器成本）。
- **🏆 面试官一眼心动的开发者画像**：职业称号 + Top 3 技术栈基因条 + 6 槽位 RPG 成就陈列柜（青铜 → 白银 → 黄金 → 传说）。

---

## 🎨 AI 拟人三段形态画廊 / Character Gallery

| 🐋 DeepSeek 娘 · 满级御姐 (Dark) | ✨ Gemini 娘 · 元气少女 (Light) |
| :---: | :---: |
| ![DeepSeek Queen](assets/demo/deepseek-queen-dark.svg) | ![Gemini Teen](assets/demo/gemini-teen-light.svg) |

| 🍵 智谱娘 · 可爱小宝宝 (Sakura) | 🥐 Claude 娘 · 琥珀御姐 (Dark) |
| :---: | :---: |
| ![Zhipu Baby](assets/demo/zhipu-baby-sakura.svg) | ![Claude Queen](assets/demo/claude-queen-dark.svg) |

<div align="center">
  <img alt="GPT Queen Light" src="assets/demo/gpt-queen-light.svg" />
</div>

---

## 🚀 2 分钟挂到你的 GitHub 主页 / Quick Start

1. 在个人主页仓库（`<你的用户名>/<你的用户名>`）创建 `.github/workflows/commitpet.yml`（完整模板见 [`examples/commitpet.yml`](examples/commitpet.yml)），设置 `pet: "deepseek"`（可选 `deepseek` / `zhipu` / `gpt` / `gemini` / `claude` / `cat` / `capybara` / `bonsai`）。
2. 在你的主页 `README.md` 粘贴动图与「进屋投喂」入口按钮（或直接打开 **[CommitPet Sanctuary](https://lunar-veil-wisp.github.io/my-darling/)** 一键复制）。

```bash
# 本地构建预览页、生成画廊并运行测试（零外部依赖）
node scripts/build-docs.js
node src/cli.js --demo
node --test test/*.test.js
```
