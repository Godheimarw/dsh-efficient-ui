# 高效UI插件（dsh-efficient-ui）

为 DeepSeek Harness 网页界面提供一组可选的界面增强功能。所有功能可在设置中单独开关，修改后立即生效。

## 使用方式

- 在 DSH 的插件页面或插件市场中安装 `dsh-efficient-ui`。
- 安装后打开 **设置 → 高效UI**，按需开启或关闭各项功能。
- 在新会话页面，工作区、模式和模型会直接展示在输入框上方，点击胶囊即可选择；在「设置 → 高效UI」中可分别开关这三行。

要求 DSH `^0.3.0-rc.4`。

## 设置开关

| 开关 | 说明 |
|---|---|
| 会话左对齐 | 将会话列与输入框左对齐并共享同一内容区域，同时提供「记录」页签。 |
| 布局记忆 | 记住左侧栏宽度与折叠状态、右侧面板宽度和底部面板高度，重新打开后自动恢复。 |
| 最近会话 | 会话列表按最近活动时间排序，并在侧栏顶部显示正在进行和刚结束的会话。 |
| 新会话选项展开 | 新会话页把全部工作区、模式和模型直接展开在输入框上方，点击胶囊即可切换，无需打开下拉菜单。 |
| 工作区胶囊行 | 单独开启或关闭新会话页的工作区选择行（关闭后「新建项目」入口也隐藏）。 |
| 模式胶囊行 | 单独开启或关闭新会话页的模式选择行。 |
| 模型胶囊行 | 单独开启或关闭新会话页的模型选择行。 |
| 会话标题完整显示 | 解除固定截断宽度，空间足够时显示完整标题；确实放不下才省略。悬停或点击标题可查看完整名称。 |
| 会话工作区标签 | 在会话头部页签行右侧靠右显示当前任务所属工作区。 |

界面文案跟随宿主语言，支持简体中文与英文。

## 更新日志

### 1.2.0

- 新增「会话标题完整显示」：标题不再固定 220px 截断，只有真实溢出时才出现省略号；截断时可悬停或点击查看完整标题。
- 新增「会话工作区标签」：在头部页签行右侧显示当前会话所在工作区，支持窄屏自动隐藏。
- 两项功能均可在「设置 → 高效UI」中独立开关。

---

# Efficient UI (dsh-efficient-ui)

A set of optional interface enhancements for the DeepSeek Harness web UI. Every feature has its own switch and takes effect immediately.

## Usage

- Install `dsh-efficient-ui` from the DSH Plugins page or plugin marketplace.
- Open **Settings → Efficient UI** and enable or disable the features you want.
- On the new-session page, workspaces, modes and models are shown directly above the composer; click a capsule to choose. Settings → Efficient UI has a separate switch for each row.

Requires DSH `^0.3.0-rc.4`.

## Settings switches

| Switch | Description |
|---|---|
| Left-aligned chat | Left-aligns the conversation column and composer within one shared content area, and adds a Records tab. |
| Layout memory | Remembers the left sidebar width and collapsed state, the right panel width, and the bottom panel height, and restores them after reopening. |
| Recent sessions | Sorts the session list by last activity and shows running and recently finished sessions at the top of the sidebar. |
| Expand new-session options | Shows every workspace, mode and model inline above the composer on the new-session page, so one click selects them without opening dropdowns. |
| Workspace capsule row | Turn the workspace row on or off independently (this also hides the New project button). |
| Mode capsule row | Turn the mode row on or off independently. |
| Model capsule row | Turn the model row on or off independently. |
| Full session title | Removes the fixed truncation width so the full title shows when space allows; an ellipsis appears only when it truly does not fit. Hover or click the title to read all of it. |
| Session workspace label | Shows the workspace of the current session, right-aligned in the empty area of the header tab row. |

The interface copy follows the host language and supports Simplified Chinese and English.

## Changelog

### 1.2.0

- Added **Full session title**: the title no longer truncates at a fixed 220px; an ellipsis appears only on real overflow, with hover/click access to the complete name.
- Added **Session workspace label**: the current session's workspace is shown right-aligned in the empty area of the header tab row and hides automatically in narrow layouts.
- Both features have independent switches in **Settings → Efficient UI**.
