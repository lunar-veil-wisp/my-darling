<div align="center">

# 🐾 CommitPet (`my-darling`)

**在你的 GitHub 主页打造一座由代码 Commit 驱动的动态像素养成小屋！**  
*Turn your GitHub activity into a living pixel sanctuary — rewarding power contributors with 6-tier room upgrades & achievements, while giving recruiters an instant, memorable snapshot of your craft.*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/my-darling-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/demo/my-darling-light.svg" />
  <img alt="lunar-veil-wisp CommitPet" src="assets/demo/my-darling-dark.svg" />
</picture>

<br/>

[![Online Studio](https://img.shields.io/badge/🎨_在线体验与满级预览-CommitPet_Studio-f59e42?style=for-the-badge)](https://lunar-veil-wisp.github.io/my-darling/)

[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-3fb950?style=flat-square)](#)
[![Node 20+](https://img.shields.io/badge/Node.js-20%2B-58a6ff?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e42?style=flat-square)](LICENSE)

</div>

---

## ✨ 为什么活跃开发者 & 面试官都喜欢它？ / Why CommitPet v0.2?

- **🏆 6 阶进化与像素房间解锁（活跃大佬成就感拉满）**：
  - `Lv.1 萌新孵化` → 温馨像素小垫子
  - `Lv.5 进阶码农` → 解锁**桌边发光小电脑**（屏幕色自动同步主力编程语言）
  - `Lv.12 架构工匠` → 解锁**像素绿植盆栽**
  - `Lv.20 开源主力` → 墙上挂出**闪耀黄金奖杯架**
  - `Lv.30 极客传说` → 宠物头顶悬浮**动态黄金王冠** + 金边卡片框
  - `Lv.50+ 开源神话` → 觉醒**神圣星辰光环** + 幻彩传说边框！
- **🎖️ 6 槽位 RPG 成就陈列柜（青铜 → 白银 → 黄金 → 传说）**：自动依据真实 **Stars / 最长连击 / 年贡献 / PR 协作 / 多语言 / 原创仓库数** 点亮勋章（如 `👑 千星传奇`、`🔥 百日铁人`、`💎 代码狂魔`、`🔀 PR 宗师`）。
- **🧬 面试官一眼看懂的技术画像**：自动生成**开发者职业称号**（如 `底层炼金术士`、`类型架构师`、`全能架构大师`）+ **Top 3 技术栈基因占比条** + `Stars / PR / 周贡献 / 年贡献` 四维指标。
- **🎭 6 种趣味心情与彩蛋**：`☕ 深夜修仙`、`🔥 狂热心流`、`😎 周末卷王`、`✨ 开心日常`、`🍖 饿肚子催更`、`💤 长草休眠`。
- **⚡ 零服务器、零依赖、纯 CSS 动画**：完全运行在 GitHub Actions 上，支持 GitHub 亮/暗主题自动切换。

---

## 🎨 不同段位与主题画廊 / Gallery

| 架构工匠 · 深夜修仙 (Dark) | 👑 开源神话 Lv.50+ · 全成就点亮 (Light) |
| :---: | :---: |
| ![Cat Night Owl](assets/demo/cat-night-dark.svg) | ![Capybara Mythic](assets/demo/capybara-streak-light.svg) |

| 极客传说 · 复古 GameBoy | 长草休眠 · 樱花甜心 (Sakura) |
| :---: | :---: |
| ![Bonsai Legend](assets/demo/bonsai-legend-gameboy.svg) | ![Cat Sleeping Sakura](assets/demo/cat-sleeping-sakura.svg) |

> 💡 打开在线配置器 **[CommitPet Studio](https://lunar-veil-wisp.github.io/my-darling/)**，点一下顶部的 **「👑 千星开源神话」** 按钮就能实时体验满级房间特效，输入你的 GitHub ID 还能同步真实数据并一键复制配置！

---

## 🚀 2 分钟挂到你的 GitHub 主页 / Quick Start

### 第 1 步：在个人主页仓库（`<你的用户名>/<你的用户名>`）新建 Workflow

创建 `.github/workflows/commitpet.yml`（模板见 [`examples/commitpet.yml`](examples/commitpet.yml)）：

```yaml
name: Update CommitPet

on:
  schedule:
    - cron: "0 */12 * * *" # 每 12 小时刷新一次
  workflow_dispatch:       # 支持在 Actions 页面手动运行

permissions:
  contents: write

jobs:
  update-pet:
    runs-on: ubuntu-latest
    steps:
      - name: Generate CommitPet SVG
        uses: lunar-veil-wisp/my-darling@main
        with:
          pet: "cat"           # cat | capybara | bonsai
          theme: "auto"        # auto (亮+暗) | dark | light | gameboy | sakura
          lang: "zh"           # zh | en
          timezone_offset: "8" # 时区偏移（北京时间填 8）
          output_dir: "dist"
          github_token: ${{ secrets.GITHUB_TOKEN }}

      - name: Push SVG to output branch
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 第 2 步：在 `Actions` 页面手动跑一次 `Update CommitPet`

### 第 3 步：粘贴到你的 `README.md`（自动跟随 GitHub 亮/暗主题）

```html
<a href="https://github.com/lunar-veil-wisp/my-darling">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_USERNAME/output/commitpet-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_USERNAME/output/commitpet-light.svg" />
    <img alt="My CommitPet" src="https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_USERNAME/output/commitpet-dark.svg" />
  </picture>
</a>
```

---

## 🛠️ 本地运行 & 欢迎贡献新宠物

```bash
node src/cli.js --demo
node src/cli.js --user lunar-veil-wisp --pet cat --theme dark --out my-pet.svg
node --test test/*.test.js
```

想给 CommitPet 画一只新宠物（修勾、企鹅、柯基、嵌入式芯片小精灵……）？5 分钟教程见 [CONTRIBUTING.md](CONTRIBUTING.md)。
