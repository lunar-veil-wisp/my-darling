<div align="center">

# 🐾 CommitPet (`my-darling`)

**在你的 GitHub 主页养一只由代码 Commit 驱动的动态像素宠物！**  
*Raise an animated pixel pet on your GitHub Profile README — 100% serverless via GitHub Actions.*

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/demo/my-darling-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/demo/my-darling-light.svg" />
  <img alt="lunar-veil-wisp CommitPet" src="assets/demo/my-darling-dark.svg" />
</picture>

<br/>

[![Online Studio](https://img.shields.io/badge/🎨_在线预览与配置器-CommitPet_Studio-f59e42?style=for-the-badge)](https://lunar-veil-wisp.github.io/my-darling/)

[![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-3fb950?style=flat-square)](#)
[![Node 20+](https://img.shields.io/badge/Node.js-20%2B-58a6ff?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e42?style=flat-square)](LICENSE)

</div>

---

## ✨ 为什么好玩？ / Highlights

- **零服务器成本**：基于 GitHub Actions 定时运行，无需自备后端，也不用配复杂密钥。
- **纯 CSS 像素动画**：不依赖 JS 和外链字体，完美通过 GitHub README 安全策略，支持亮/暗模式自动切换。
- **实时状态与隐藏彩蛋**：
  - ☕ **深夜修仙**：凌晨 0:00–5:00 提交代码，宠物端出热腾腾的咖啡 + 窗外切星空！
  - 🔥 **狂热心流**：连续提交 ≥ 5 天，触发火焰特效与快速跳跃！
  - 😎 **周末卷王**：周末高频提交，自动戴上赛博墨镜！
  - 🍖 **饿肚子催更**：超过 3 天没提交，举牌 `FEED!` 催你写代码！
  - 💤 **长草休眠**：超过 14 天不活跃，头顶长出嫩芽呼呼大睡！
- **等级进化与房间装饰**：Lv.5 解锁桌边小电脑（屏幕自动同步你的主力编程语言配色），Lv.30 解锁悬浮传说金冠！

---

## 🎨 宠物与主题画廊 / Gallery

| 赛博橘猫 · 深夜修仙 (Dark) | 淡定卡皮巴拉 · 狂热心流 (Light) |
| :---: | :---: |
| ![Cat Night Owl](assets/demo/cat-night-dark.svg) | ![Capybara Streak](assets/demo/capybara-streak-light.svg) |

| 像素赛博盆栽 · 传说金冠 (GameBoy) | 赛博橘猫 · 长草休眠 (Sakura) |
| :---: | :---: |
| ![Bonsai Legend](assets/demo/bonsai-legend-gameboy.svg) | ![Cat Sleeping Sakura](assets/demo/cat-sleeping-sakura.svg) |

> 💡 点击访问在线配置器 **[CommitPet Studio](https://lunar-veil-wisp.github.io/my-darling/)**（或本地双击 [`docs/index.html`](docs/index.html)），输入你的 GitHub 用户名即可实时预览并一键复制配置代码！

---

## 🚀 2 分钟挂到你的 GitHub 主页 / Quick Start

### 第 1 步：在你的个人主页仓库（`<你的用户名>/<你的用户名>`）新建 Workflow

创建文件 `.github/workflows/commitpet.yml`（完整模板见 [`examples/commitpet.yml`](examples/commitpet.yml)）：

```yaml
name: Update CommitPet

on:
  schedule:
    - cron: "0 */12 * * *" # 每 12 小时刷新一次
  workflow_dispatch:       # 支持在 Actions 页面手动立即运行

permissions:
  contents: write

jobs:
  update-pet:
    runs-on: ubuntu-latest
    steps:
      - name: Generate CommitPet SVG
        uses: lunar-veil-wisp/my-darling@main
        with:
          pet: "cat"           # 可选: cat | capybara | bonsai
          theme: "auto"        # 可选: auto (同时生成亮暗版) | dark | light | gameboy | sakura
          lang: "zh"           # 可选: zh | en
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

### 第 2 步：手动跑一次 Action
打开你主页仓库的 **Actions** → 点击 **Update CommitPet** → 点击 **Run workflow**。

### 第 3 步：粘贴到你的 `README.md`（自动跟随 GitHub 亮/暗主题）

将下面的 `YOUR_USERNAME` 替换为你的 GitHub 用户名（例如 `lunar-veil-wisp`）：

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

## ⚙️ 参数配置 / Inputs

| 参数 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `username` | 仓库拥有者 | 要统计的 GitHub 用户名 |
| `pet` | `cat` | 宠物物种：`cat`（橘猫）、`capybara`（卡皮巴拉）、`bonsai`（像素盆栽） |
| `theme` | `auto` | 主题：`auto`（自动生成 dark + light）、`dark`、`light`、`gameboy`、`sakura` |
| `lang` | `zh` | 显示语言：`zh` / `en` |
| `pet_name` | 空 | 自定义宠物昵称 |
| `timezone_offset` | `8` | 判定“深夜修仙”和“周末卷王”的本地时区偏移 |
| `mood_override` | 空 | 强制指定心情（调试用）：`happy` / `streak` / `night-owl` / `weekend` / `hungry` / `sleeping` |

---

## 🛠️ 本地运行与开发 / Local CLI

无需安装任何第三方依赖（仅需 Node.js 20+）：

```bash
# 1. 生成演示画廊 SVG
node src/cli.js --demo

# 2. 用你的真实 GitHub 账号生成一张图试试
node src/cli.js --user lunar-veil-wisp --pet capybara --theme dark --out my-pet.svg

# 3. 运行自动化测试
node --test test/*.test.js
```

---

## 🤝 欢迎 PR 贡献新宠物皮肤！

每一只宠物都是一个纯文本 `16×16` 像素网格，5 分钟就能画一只你的专属宠物（修勾、柯基、柴犬、企鹅、外星人……）！  
详细教程请查看 [CONTRIBUTING.md](CONTRIBUTING.md)。
