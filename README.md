# 📚 Vocana 英语单词本

记录学习英语时遇到的陌生单词，支持自动查词、间隔重复复习和多设备同步。

## ✨ 功能

- 🔍 **自动查词** — 输入单词自动获取中文释义、词性、音标和例句
- 🧠 **间隔重复** — 基于 SM-2 算法，根据掌握程度智能安排复习时间
- 🃏 **翻转卡片** — 经典正反面卡片，四级评分（不认识 / 模糊 / 认识 / 轻松）
- 📊 **学习统计** — 掌握程度分布、近 7 天复习记录、连续打卡天数
- ☁️ **多设备同步** — 通过 GitHub Gist 同步单词本和学习进度
- 💾 **本地优先** — 数据存在浏览器本地，支持 JSON 导出/导入备份
- 📱 **响应式 UI** — 手机底部导航，桌面侧边栏，自适应布局

## 🚀 快速开始

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:5173`。

## 🌐 部署到 GitHub Pages

1. 新建 GitHub 仓库，将代码推送到 `main` 分支

2. 进入仓库 **Settings → Pages**，Source 选 **GitHub Actions**

3. 每次推送 `main` 分支，Actions 自动构建并部署

## 🔄 配置多设备同步（可选）

同步功能通过 GitHub Gist 实现，数据加密存储在你自己的账户中。

1. 打开 [GitHub Token 创建页面](https://github.com/settings/tokens/new?scopes=gist&description=Vocana+sync)，勾选 `gist` 权限后生成 Token

2. 在 App 的**设置**页面粘贴 Token，点击 **⬆ 上传**

3. 在其他设备输入同一 Token，点击 **⬇ 拉取** 即可同步

> 🔒 Token 仅存储在本地浏览器，不会上传到任何服务器。

## 🛠️ 技术栈

- [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Free Dictionary API](https://dictionaryapi.dev/) — 词性、音标、英文释义
- [MyMemory API](https://mymemory.translated.net/) — 中文翻译
- [GitHub Gist API](https://docs.github.com/en/rest/gists) — 数据同步

## 💿 本地备份

在设置页面可以将全部单词和学习进度导出为 JSON 文件，也可以从 JSON 文件导入恢复数据。
