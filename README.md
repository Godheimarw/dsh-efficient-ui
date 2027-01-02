# 高效UI插件（dsh-efficient-ui）

> **让 DSH 在有限的屏幕里，装下更多有用信息。**

![高效UI插件：三分栏紧凑布局示例](docs/images/overview.png)

<p align="center"><sub>左侧会话列表、中间完整对话列、右侧工作区面板——同一屏里同时保留上下文、任务内容和工具入口。</sub></p>

## 为什么是“紧凑”

DSH 原生界面为了居中阅读，会在对话列两侧留下较大的空白。当窗口被侧栏、右侧面板或工作区分割后，真正用于阅读消息的宽度就更少了。

高效UI插件不更换主题，也不增加额外界面，而是把被留白浪费的空间还给内容：

- 会话列与输入框左对齐，共享同一内容矩形；
- 对话列占满左右侧栏之间的中间轨道；
- 右侧栏、左侧栏、底部面板都保留原生拖动与折叠；
- 在同样的窗口里，可以一屏看完原本需要折行或滚动的表格、清单和说明；
- 所有增强都可以在设置里逐项关闭，不喜欢的功能不会打扰你。

## 同一屏，开启前后

|                 关闭「会话左对齐」                  |            开启「会话左对齐」（默认）             |
| :----------------------------------------: | :----------------------------------: |
| ![关闭会话左对齐](docs/images/left-align-off.png) | ![开启会话左对齐](docs/images/left-align-on.png) |
| 对话列居中，左右留白较大 | 对话列左对齐并占满中间轨道，并多出「记录」页签 |

对比时右侧栏已收起，只保留左侧会话列表，确保中间轨道宽度一致；两张截图使用同一窗口、同一会话、同一份合成演示数据。

## 功能一览

### 1. 会话左对齐与「记录」页签

- 会话列与输入框左对齐并共享同一内容矩形；
- 对话列占满中间轨道，右侧栏变宽时自动让出空间；
- 会话头部增加「记录」页签，可按轮次查看并跳转到历史消息；
- 隐藏 DSH 0.4.0 会话右上角的「环境」面板及开关，把环境信息（工作区、主目录、执行主机、编辑工作区入口）放到会话顶栏右下方，避免面板在左对齐布局下错位遮挡正文；关闭左对齐后原生面板恢复显示；
- 左侧分割线、右侧分割线仍使用宿主原生把手拖动，不添加自定义滑杆。

### 2. 新会话选项展开

![新会话选项展开](docs/images/hero-options.png)

在新会话页面，把**工作区、模式、模型**直接展开在输入框上方：

- 工作区以胶囊形式直接点选，不需要先打开下拉菜单；
- 模式（标准 / 聊天 / PTC / 极简 / 创造）同样一眼可选；
- 三行可以分别开关，也可以整体关闭「新会话选项展开」。

> 演示实例没有配置模型，所以截图中模型行显示「暂无可用模型」；配置模型后这里会直接显示可选模型胶囊。

### 3. 布局记忆

记住左侧栏宽度与折叠状态、右侧面板宽度、底部面板高度；重新打开 DSH 后自动恢复。  
关掉这个开关后，布局回到宿主默认行为。

### 4. 最近会话

![最近会话悬浮条](docs/images/recent-sessions.png)

会话列表按最后活动时间排序，并在侧栏顶部显示正在进行和刚结束的会话。  
截图中「已完成 3」列出了最近结束的三个会话，点击任意一条即可直接打开；点击已结束的条目后，它会从提醒中移除。  
原生侧栏空间不足时，这条悬浮信息会自动隐藏，不会遮挡原本的界面。

### 5. 会话标题完整显示

标题不再固定截断；只有确实放不下时才出现省略号，悬停或点击可查看完整标题。

### 6. 分割线悬停发光

鼠标移到左右分割线附近时，**分割线本身**会亮起（蓝色细线 + 光晕），方便确认可以拖动的位置。

- 不改变鼠标光标；
- 不整框高亮，只亮分割线；
- 可在 **设置 → 高效UI → 分割线悬停发光** 中关闭；
- 关闭后分割线仍然可以正常拖动。

### 7. 设置页逐项开关

![高效UI设置页](docs/images/settings.png)

所有功能都注册在 **设置 → 高效UI** 下，修改后立即生效，并保存在本机浏览器中。截图展示的是主要开关（其余开关在页面下方，可继续滚动查看）。

## 功能开关

| 开关 | 说明 |
|---|---|
| 会话左对齐 | 对话列与输入框左对齐、共享内容区域，提供「记录」页签，并把右上角环境信息（含主目录）迁到会话顶栏右下方。 |
| 分割线悬停发光 | 鼠标移到左右分割线时让分割线发亮；关闭后不再发亮，仍可拖动。 |
| 布局记忆 | 记住左/右侧栏、底部面板尺寸与折叠状态，重新打开后恢复。 |
| 新会话右侧栏记忆 | 记住你上次手动展开/折叠右侧栏的状态，新建会话时自动沿用。 |
| 最近会话 | 会话按最近活动排序，并在侧栏顶部显示正在进行和刚结束的会话。 |
| 新会话选项展开 | 新会话页把工作区、模式、模型直接展开在输入框上方。 |
| 工作区胶囊行 | 单独开关新会话页的工作区选择行（关闭后「新建项目」入口也隐藏）。 |
| 模式胶囊行 | 单独开关新会话页的模式选择行。 |
| 模型胶囊行 | 单独开关新会话页的模型选择行。 |
| 会话标题完整显示 | 取消固定截断宽度；只有真实溢出时才省略，可悬停或点击查看完整标题。 |

## 安装与使用

1. 在 DSH 的 **插件** 页面或插件市场中安装 `dsh-efficient-ui`；
2. 打开 **设置 → 高效UI**，按需开启或关闭各项功能；
3. 新会话页可直接点击输入框上方的工作区、模式、模型胶囊；
4. 拖动左右分割线调整侧栏宽度，原生把手仍然有效。

要求 DSH `>=0.3.0-rc.1`。界面文案跟随宿主语言，支持简体中文与英文。

## 兼容性

已在以下环境验证：

- codex-ui **平铺模式**（`data-dsh-glass-compat`）
- codex-ui **云母玻璃模式**（`data-dsh-glass-float`）
- **无 codex-ui** 的原生界面

插件不依赖 codex-ui 专属属性；没有 codex-ui 时，最近会话悬浮条会在原生侧栏宽度不足时自动隐藏，其余功能正常。

悬浮条会按侧栏类型分别对齐：

- **有 codex-ui**：保持原来的位置，顶部与「新会话」行对齐，左缘位于最宽标签之后，右缘与面板行右边缘对齐；
- **无 codex-ui（原生侧栏）**：顶部与第一行面板（如「插件」）对齐，左缘位于最宽的面板标签之后（如「大肥鱼军械库」的「库」之后），不再覆盖居中的「新会话」行。

两种情况下侧栏确实过窄时才会自动隐藏。

## 更新日志

### 1.5.2

- 修复开启 codex-ui 后「最近会话」悬浮条位置与之前不一致的问题：悬浮条改为区分侧栏类型——有 codex-ui 时仍从「新会话」行顶部开始；无 codex-ui 的原生侧栏仍从第一行面板（插件）顶部开始。
- 两种环境都保持左缘跟随最宽标签尾部、右缘与面板行右边缘对齐。

### 1.5.1

- 修复未安装 codex-ui 的原生 DSH 界面中「最近会话」悬浮条（进行中 / 已完成）不显示的问题：原生侧栏把「新会话」标签居中，预留其宽度后悬浮条空间不足而被隐藏；现在悬浮条固定对齐面板列表：顶部与第一行面板（插件）对齐、左缘在最宽面板标签之后、右缘与面板行右边缘对齐。
- 测量侧栏标签与控件时忽略不可见元素（原生「新会话」的快捷键提示、悬停才显示的取消固定按钮），避免悬浮条位置被推偏或右侧留下空位。
- 调整悬浮条头部内边距与窄宽度阈值，使原生默认 280px 侧栏下也能完整显示「进行中 / 已完成」标题。

### 1.5.0

- 开启「会话左对齐」时隐藏 DSH 0.4.0 右上角的环境面板及其头部开关，避免面板在左对齐布局下排版错乱并遮挡正文。
- 把环境信息（工作区名称与编辑入口、主目录名称与父目录、执行主机）迁移到会话顶栏右下方原「会话工作区标签」的位置；主目录段支持右键打开原生目录操作菜单；关闭左对齐后恢复原生环境面板。
- 环境徽标按会话顶栏宽度（宿主内联尺寸容器）逐级收缩：先隐藏执行主机，再隐藏主目录父路径，再隐藏各段标签文字；极窄时整体隐藏，避免遮挡标题或越出会话框。
- 移除已被环境面板取代的「会话工作区标签」功能开关。
- 隐藏环境面板时同步取消正文为面板让出的右侧留白。

### 1.4.0

- 新增「新会话右侧栏记忆」开关（默认开启）：新建会话时沿用上次手动展开/折叠右侧栏的状态，可在「设置 → 高效UI」单独关闭。

### 1.3.2

- 兼容 `>=0.3.0-rc.1` 的多个 DSH 版本，不再锁定 `^0.3.0-rc.4`。
- 修复新会话选项区被 dsh-later 待发送 dock 负边距遮挡、工作区胶囊顶部被裁切的问题。
- 修复右侧栏宽度记忆被展开动画过渡值覆盖的问题；未恢复宿主宽度时才用存档兜底。
- 收窄右侧分割线把手并让发光线贴左缘，避开对话区滚动条与右侧栏标签按钮。
- 修复宽 dock 在宽视口下被误判为小标签、宽度缩成 max-content 并居中的问题。

### 1.3.1

- 改进「会话左对齐」对比截图：收起右侧栏后重新截取，左对齐前后的左右留白差异更清晰。

### 1.3.0

- 新增「分割线悬停发光」开关：鼠标移到左右分割线时只让分割线本身亮起；关闭后不再发亮，仍可拖动。
- 修复左右侧栏分割线拖动与三分栏布局；原版列宽手柄保持隐藏，不添加自定义滑杆。
- 改进 codex-ui 平铺 / 云母玻璃 / 无 codex-ui 环境下的布局兼容性。
- README 改为图文介绍，补充总览、左对齐前后对比、新会话选项、最近会话与设置页截图。

### 1.2.0

- 新增「会话标题完整显示」：不再固定 220px 截断，只有真实溢出时才出现省略号；截断时可悬停或点击查看完整标题。
- 新增「会话工作区标签」：在头部页签行右侧显示当前会话所在工作区，支持窄屏自动隐藏。
- 新增「分割线悬停发光」开关：分割线悬停提示可独立关闭，不影响拖动。
- 改进 codex-ui 平铺 / 云母玻璃 / 无 codex-ui 环境下的布局兼容性。

---

# Efficient UI (dsh-efficient-ui)

> **More useful information in the same amount of screen.**

A set of optional interface enhancements for the DeepSeek Harness web UI. The goal is simple: make DSH compact without making it crowded. Every feature has its own switch and takes effect immediately.

## Highlights

- **Left-aligned chat**: the conversation column and composer share one left-aligned content area; the column fills the middle track between the sidebars, so tables and checklists fit on one screen. It also hides the DSH 0.4.0 top-right environment panel and moves its environment info (workspace, execution host, edit-workspace entry) below the session header.
- **Expand new-session options**: workspaces, modes and models are shown as inline capsules directly above the composer.
- **Layout memory**: remembers sidebar widths, collapsed state, right panel width and bottom panel height.
- **Recent sessions**: sorts sessions by last activity and shows running/recently finished sessions at the top of the sidebar (hidden gracefully when the native sidebar is too narrow).
- **Full session title**: removes fixed truncation so the title shows in full unless it truly does not fit.
- **Divider hover glow**: hovering a splitter glows only the divider line; can be disabled in settings while dragging keeps working.

## Settings switches

| Switch | Description |
|---|---|
| Left-aligned chat | Left-aligns the conversation column and composer within one shared content area, adds a Records tab, and moves the top-right environment info below the session header. |
| Divider hover glow | Glows the divider line when hovering a splitter; turning it off hides the glow while dragging still works. |
| Layout memory | Remembers the left sidebar width/collapsed state, right panel width and bottom panel height. |
| New-session right sidebar memory | Remembers your last manual right-sidebar expand/collapse state and applies it to new sessions. |
| Recent sessions | Sorts the session list by last activity and shows running/recently finished sessions at the top of the sidebar. |
| Expand new-session options | Shows workspaces, modes and models inline above the composer on the new-session page. |
| Workspace capsule row | Toggle the workspace row independently (this also hides the New project entry). |
| Mode capsule row | Toggle the mode row independently. |
| Model capsule row | Toggle the model row independently. |
| Full session title | Removes fixed truncation; an ellipsis appears only on real overflow, with hover/click access to the full title. |

## Install

1. Install `dsh-efficient-ui` from the DSH Plugins page or plugin marketplace.
2. Open **Settings → Efficient UI** and enable or disable features as needed.
3. Requires DSH `>=0.3.0-rc.1`. The interface copy follows the host language (Simplified Chinese and English).

## Compatibility

Tested with codex-ui tiled mode, codex-ui mica glass mode, and the native DSH interface without codex-ui. No codex-ui-specific attribute is required.

The dock aligns differently for each sidebar type:

- **With codex-ui**: keeps its original position — top aligned with the New Session row, left edge after the widest label, right edge aligned with the panel rows.
- **Without codex-ui (native sidebar)**: top aligned with the first panel row (e.g. Plugins), left edge after the widest panel label, so it no longer covers the centered New Session row.

In both cases it hides only when the sidebar is genuinely too narrow.

## Changelog

### 1.5.2

- Fixed the dock position changing after codex-ui was enabled: the dock now distinguishes sidebar types — with codex-ui it starts at the New Session row top again; without codex-ui (native sidebar) it still starts at the first panel row (Plugins).
- In both environments the left edge follows the widest label and the right edge lines up with the panel rows.

### 1.5.1

- Fixed the Recent sessions dock (active / finished) not showing in the native DSH UI without codex-ui: the native sidebar centers its New Session label, and reserving that width left no room for the dock. The dock now aligns with the panel list: top with the first panel row (Plugins), left after the widest panel label, right with the panel rows' right edge.
- Label and control measurement ignores invisible elements (the native New Session shortcut hint and the hover-only unpin action), so the dock is neither pushed past the column nor left with a dead gap on the right.
- Tuned the dock header padding and narrow threshold so the active / finished header fits in the default 280px native sidebar.

### 1.5.0

- When Left-aligned chat is on, hides the DSH 0.4.0 top-right Environment panel and its header toggle, preventing its broken layout from covering the transcript.
- Moves the environment information (workspace name with edit entry, main folder name and parent folder, execution host) below the session header, where the old workspace label used to be; the main folder opens the native directory menu on right-click, and turning left alignment off restores the native panel.
- The environment badge reacts to the session header width: it sheds the execution host first, then the main folder's parent path, then the segment labels, and hides entirely when the header is extremely narrow, so it never covers the title or overflows the session frame.
- Removes the "Session workspace label" switch that the Environment panel had superseded.
- Cancels the transcript's right-side reserve for the hidden panel.

### 1.4.0

- Added the "New-session right sidebar memory" switch (on by default): new sessions reuse your last manual right-sidebar expand/collapse state, and can be turned off in Settings → Efficient UI.

### 1.3.2

- Supports DSH `>=0.3.0-rc.1` instead of locking to `^0.3.0-rc.4`.
- Fixed the new-session options area being overlapped by the dsh-later pending dock's negative margin (which clipped the top of the workspace capsule).
- Fixed right sidebar width memory being overwritten by mid-animation transient widths; saved width now acts only as a fallback when the host has not restored it.
- Narrowed the right splitter hit area and aligned the glow line to its left edge, avoiding the conversation scrollbar and right-panel tab buttons.
- Fixed wide docks being mistaken for small capsules on wide viewports and shrinking to max-content.

### 1.3.1

- Improved the left-align comparison screenshots: recaptured with the right sidebar collapsed so the margin difference is clearly visible.

### 1.3.0

- Added the **Divider hover glow** switch: hovering a splitter glows only the divider line; turning it off hides the glow while dragging still works.
- Fixed left/right sidebar divider dragging and the three-pane layout; native column-width handles stay hidden and no custom sliders are added.
- Improved layout compatibility across codex-ui tiled, mica glass and native DSH.
- Rewrote the README with screenshots for the overview, left-align comparison, new-session options, recent sessions and settings.

### 1.2.0

- Added **Full session title** and **Session workspace label**, each with its own switch.
- Added the **Divider hover glow** switch; dragging the native splitter is unaffected when the glow is off.
- Improved layout compatibility across codex-ui tiled/mica modes and native DSH.
