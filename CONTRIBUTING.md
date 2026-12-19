# 贡献你的专属像素宠物 / Contributing a New Pet Skin

感谢你愿意给 **CommitPet** 添砖加瓦！添加一只新宠物完全不需要画图软件，只需要编写一个 `16 × 16` 的字符网格。

## 5 分钟新增一只宠物

1. 打开 [`src/core/pets.js`](src/core/pets.js)。
2. 在 `PETS` 对象里新增一个键（例如 `shiba`、`penguin`、`duck`）：
   - `palette`：定义每个单字母对应的十六进制颜色（`.` 代表透明）。
   - `frames`：提供 **2 帧**，每帧 **16 行**，每行必须严格 **16 个字符**（第 2 帧通常只需微调眼睛眨眼、耳朵或尾巴，就能产生生动的动画）。
3. 运行测试确保网格尺寸与渲染完全合规：
   ```bash
   node --test test/*.test.js
   ```
4. 本地预览效果：
   ```bash
   node src/cli.js --mock --pet <你的宠物id> --theme dark --out preview.svg
   ```
   用浏览器打开 `preview.svg` 检查动画是否可爱流畅。
5. 提交 Pull Request，并在 PR 描述里附上效果图，我们会尽快合入并把你加入贡献者列表！
