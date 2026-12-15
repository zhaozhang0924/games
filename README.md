# Games

网页小游戏合集仓库，采用多子项目结构，通过 GitHub Actions 自动构建并部署到 GitHub Pages。

## 子游戏列表

| 游戏 | 目录 | 技术栈 | 在线地址 |
| --- | --- | --- | --- |
| 捏捏乐 · 3D 软萌玩具 | [`squishy-toys/`](./squishy-toys) | Three.js + TypeScript + Vite + GLSL + Web Audio | `https://zhaozhang0924.github.io/games/squishy-toys/` |

## 本地开发

```bash
cd squishy-toys
npm install
npm run dev
```

## 部署说明

推送到 `main` 分支后，[`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) 会自动构建所有包含 `package.json` 的子游戏目录，并将根目录 `index.html` 与各子游戏产物汇总发布至 GitHub Pages。
