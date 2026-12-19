# 高效UI插件（dsh-efficient-ui）

把三个通用 DSH 界面增强整合为一个插件，并提供带独立开关的设置页：

| 开关 | 作用 |
|---|---|
| 会话左对齐 | 会话列与输入框左对齐并共享同一内容矩形；保留列宽拖动、「记录」页签等能力 |
| 布局记忆 | 记住并恢复左侧栏宽度与折叠状态、右侧栏宽度、底部面板高度 |
| 最近会话 | 会话列表按最后活动时间排序，在侧栏顶部显示进行中/刚结束的会话 |

> 文件「复制与发送」因依赖本机 KDE Wayland 环境，已拆为独立插件 `dsh-copy-send`。

## 设置页

宿主 **设置 → 高效UI**（也出现在插件详情页的配置入口）。卡片式列表，每项有一个
`role="switch"` 开关和一句说明。状态保存在浏览器 `localStorage` 的
`dsh-efficient-ui.settings.v1` 键中，默认全部开启；同一浏览器的其它标签页会通过
`storage` 事件自动同步。

每个模块位于 `src/modules/`，是独立的 Cordis 子插件；主入口 `src/main.js` 按开关状态
用 `ctx.plugin()` 挂载、`fiber.dispose()` 卸载，切换无需刷新页面。

## 安装

- **插件市场 / DSH 插件页**：从 npm 包 `dsh-efficient-ui` 安装。
- **本地目录**：在插件页添加本目录，或用 `plugin_manager` 的 `install_bundle` 指向本目录。
- 安装后请停用旧的 `dsh-left-chat`、`dsh-layout-memory`、`dsh-session-recency`，
  避免功能重复。

要求：DSH `^0.3.0-rc.4`。

## 构建

`client.js` 由 `node build.mjs` 从 `src/` 生成；修改 `src/` 后执行：

```bash
node build.mjs
```

## 本地存储键

- 开关状态：`dsh-efficient-ui.settings.v1`
- 布局记忆：`dsh.layout-memory.v1`
- 最近会话已完成记录：`dsh-session-recency.completed.v1`

开关只保存在当前浏览器，不跨浏览器或设备同步。

## 发布到 npm / 插件市场

1. 确认 `package.json` 已填好 `repository`、`author` 等信息（本地开发版可先留空）。
2. `npm pack --dry-run` 检查打包文件（应只包含 `index.js`、`client.js`、
   `cordis.patch.yml`、`locale/`、`icon.svg`、`README.md`、`LICENSE`）。
3. `npm publish --access public` 发布到 npm（需要先 `npm login`）。
4. 到 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)
   提 PR，在插件列表中加入一条指向 `dsh-efficient-ui` 的条目即可上架市场。

## 限制说明

- 界面文案目前为中文；`locale/en.json` 仅用于插件列表里的名称和描述。
- 关闭「会话左对齐」会恢复本模块改过的行内样式，并移除注入的「记录」页签与样式表。
- 关闭「布局记忆」会移除底部拖拽分割线并停止写入，已保存记录保留。
- 关闭「最近会话」会在原本是手动排序时恢复手动排序。
