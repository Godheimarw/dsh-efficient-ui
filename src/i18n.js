/**
 * 高效UI插件 —— 界面文案字典与语言接入。
 *
 * 字典注册到宿主的 Client locale 服务（ctx.locale），跟随
 * 「设置 → 通用 → 语言」实时切换；当前提供简体中文与英文两套。
 * 键名与英文文案同时供设置页、记录页签、最近会话浮层使用。
 */
const EFFICIENT_UI_NS = 'dsh-efficient-ui'

const EFFICIENT_UI_MESSAGES = {
  zh: {
    'settings.label': '高效UI',
    'settings.title': '高效UI插件',
    'settings.subtitle': '按需开启以下功能，更改即时生效并保存在本机浏览器。',
    'feature.left-align.title': '会话左对齐',
    'feature.left-align.description': '把会话列和输入框改为左对齐并共享同一内容矩形，同时提供「记录」页签；隐藏右上角环境面板，把环境信息移到会话顶栏右下方。',
    'feature.left-split-glow.title': '分割线悬停发光',
    'feature.left-split-glow.description': '鼠标移到左右分割线时让分割线发亮；关闭后不再发亮，仍可正常拖动。',
    'feature.layout-memory.title': '布局记忆',
    'feature.layout-memory.description': '记住左侧栏宽度与折叠状态、右侧面板宽度和底部面板高度，刷新后自动恢复。',
    'feature.rightbar-remember.title': '新会话右侧栏记忆',
    'feature.rightbar-remember.description': '记住你上次手动展开或折叠右侧栏的状态，新建会话时沿用；已有会话的展开状态不受影响。',
    'feature.session-recent.title': '最近会话',
    'feature.session-recent.description': '会话列表按最后活动时间排序，并在侧栏顶部显示正在进行和刚结束的会话。',
    'feature.hero-options.title': '新会话选项展开',
    'feature.hero-options.description': '在新会话页把全部工作区和模式直接展开在输入框上方，点击胶囊即可切换，不再需要打开下拉菜单。',
    'feature.heroWorkspace.title': '工作区胶囊行',
    'feature.heroWorkspace.description': '在新会话页显示工作区选择行；关闭后隐藏该行，不影响其它选项。',
    'feature.heroMode.title': '模式胶囊行',
    'feature.heroMode.description': '在新会话页显示模式选择行；关闭后隐藏该行，不影响其它选项。',
    'feature.heroModel.title': '模型胶囊行',
    'feature.heroModel.description': '在新会话页显示模型选择行；关闭后隐藏该行，不影响其它选项。',
    'feature.title-expand.title': '会话标题完整显示',
    'feature.title-expand.description': '标题栏不再固定截断宽度，空间够时显示完整名称；确实放不下才省略。悬停或点击标题可查看完整文本。',
    'header.environment': '环境',
    'header.workspace': '工作区',
    'header.mainFolder': '主目录',
    'header.host': '执行主机',
    'header.editWorkspace': '编辑工作区',
    'header.fullTitle': '完整标题',
    'heroOptions.workspaces': '工作区',
    'heroOptions.mode': '模式',
    'heroOptions.model': '模型',
    'heroOptions.loading': '正在加载工作区…',
    'heroOptions.loadFailed': '加载工作区失败',
    'heroOptions.create': '新建项目',
    'heroOptions.createFailed': '新建项目失败：{detail}',
    'heroOptions.modeFailed': '切换模式失败，请重试',
    'heroOptions.modelLoading': '正在读取模型…',
    'heroOptions.modelEmpty': '暂无可用模型',
    'heroOptions.modelFailed': '切换模型失败，请重试',
    'heroOptions.defaultName': '默认工作区',
    'heroOptions.sectionAria': '新会话选项',
    'heroOptions.workspacesAria': '选择新会话的工作区',
    'heroOptions.modeAria': '选择新会话的模式',
    'heroOptions.modelAria': '选择新会话的模型',
    'error.storageWriteFailed': '无法写入本地存储，本次更改仅在当前页面生效，刷新后可能恢复原状。',
    'error.moduleStartFailed': '功能模块启动失败，请刷新页面后重试。',
    'error.moduleStartFailedDetail': '功能模块启动失败：{detail}',
    'records.tab': '记录',
    'records.count': '共 {count} 轮',
    'records.loading': '正在加载完整记录…',
    'records.empty': '暂无记录',
    'records.noPrompt': '（无提示词预览）',
    'records.jumpTo': '跳转到第 {turn} 轮',
    'records.turn': '第 {turn} 轮',
    'records.errorNotLocated': '未定位到第 {turn} 轮内容，请重试',
    'records.errorJump': '跳转失败：{detail}',
    'recency.active': '进行中',
    'recency.done': '已完成',
    'recency.justNow': '刚刚',
    'recency.minutes': '{n} 分',
    'recency.hours': '{n} 时',
    'recency.days': '{n} 天',
    'recency.pending.approval': '待确认',
    'recency.pending.planReview': '待审计划',
    'recency.pending.question': '待回答',
    'recency.pending.waiting': '等待',
    'recency.doneTitle': '{title} · 已结束，点击查看并清除',
  },
  en: {
    'settings.label': 'Efficient UI',
    'settings.title': 'Efficient UI plugin',
    'settings.subtitle': 'Turn features on or off as needed. Changes take effect immediately and are saved in this browser.',
    'feature.left-align.title': 'Left-aligned chat',
    'feature.left-align.description': 'Left-aligns the conversation column and composer within a shared content area, adds a Records tab, hides the top-right environment panel, and moves its information below the session header.',
    'feature.left-split-glow.title': 'Divider hover glow',
    'feature.left-split-glow.description': 'Glows the divider line when hovering over the left or right splitter. Turning it off hides the glow; dragging still works.',
    'feature.layout-memory.title': 'Layout memory',
    'feature.layout-memory.description': 'Remembers the left sidebar width and collapsed state, the right panel width, and the bottom panel height, and restores them after reload.',
    'feature.rightbar-remember.title': 'New-session right sidebar memory',
    'feature.rightbar-remember.description': 'Remembers your last manual expand/collapse of the right sidebar and applies it to new sessions; existing sessions keep their own state.',
    'feature.session-recent.title': 'Recent sessions',
    'feature.session-recent.description': 'Sorts the session list by last activity and shows running and recently finished sessions at the top of the sidebar.',
    'feature.hero-options.title': 'Expand new-session options',
    'feature.hero-options.description': 'Shows every workspace and mode inline above the composer on the new-session page so you can switch with one click instead of opening dropdowns.',
    'feature.heroWorkspace.title': 'Workspace capsule row',
    'feature.heroWorkspace.description': 'Show the workspace row on the new-session page. Turning it off hides only this row.',
    'feature.heroMode.title': 'Mode capsule row',
    'feature.heroMode.description': 'Show the mode row on the new-session page. Turning it off hides only this row.',
    'feature.heroModel.title': 'Model capsule row',
    'feature.heroModel.description': 'Show the model row on the new-session page. Turning it off hides only this row.',
    'feature.title-expand.title': 'Full session title',
    'feature.title-expand.description': 'Removes the fixed truncation width so the full title shows when space allows; an ellipsis appears only when it truly does not fit. Hover or click the title to read all of it.',
    'header.environment': 'Environment',
    'header.workspace': 'Workspace',
    'header.mainFolder': 'Main folder',
    'header.host': 'Host',
    'header.editWorkspace': 'Edit workspace',
    'header.fullTitle': 'Full title',
    'heroOptions.workspaces': 'Workspaces',
    'heroOptions.mode': 'Mode',
    'heroOptions.model': 'Model',
    'heroOptions.loading': 'Loading workspaces…',
    'heroOptions.loadFailed': 'Could not load workspaces',
    'heroOptions.create': 'New project',
    'heroOptions.createFailed': 'Could not create the project: {detail}',
    'heroOptions.modeFailed': 'Could not switch mode. Try again.',
    'heroOptions.modelLoading': 'Loading models…',
    'heroOptions.modelEmpty': 'No models available',
    'heroOptions.modelFailed': 'Could not switch model. Try again.',
    'heroOptions.defaultName': 'Default workspace',
    'heroOptions.sectionAria': 'New session options',
    'heroOptions.workspacesAria': 'Workspace for the new session',
    'heroOptions.modeAria': 'Mode for the new session',
    'heroOptions.modelAria': 'Model for the new session',
    'error.storageWriteFailed': 'Could not write to local storage. This change applies to the current page only and may be lost after reload.',
    'error.moduleStartFailed': 'Failed to start the feature module. Reload the page and try again.',
    'error.moduleStartFailedDetail': 'Failed to start the feature module: {detail}',
    'records.tab': 'Records',
    'records.count': 'Turns: {count}',
    'records.loading': 'Loading full history…',
    'records.empty': 'No records yet',
    'records.noPrompt': '(No prompt preview)',
    'records.jumpTo': 'Jump to turn {turn}',
    'records.turn': 'Turn {turn}',
    'records.errorNotLocated': 'Could not locate the content of turn {turn}. Try again.',
    'records.errorJump': 'Jump failed: {detail}',
    'recency.active': 'Active',
    'recency.done': 'Done',
    'recency.justNow': 'just now',
    'recency.minutes': '{n}m',
    'recency.hours': '{n}h',
    'recency.days': '{n}d',
    'recency.pending.approval': 'Approval',
    'recency.pending.planReview': 'Plan review',
    'recency.pending.question': 'Question',
    'recency.pending.waiting': 'Waiting',
    'recency.doneTitle': '{title} · Finished — click to view and clear',
  },
}

/**
 * 注册字典并返回翻译函数。宿主没有 locale 服务时按文档语言做静态回退。
 * @param ctx - Client 插件上下文。
 * @returns {(key: string, params?: Record<string, unknown>) => string}
 */
function registerEfficientUILocale(ctx) {
  if (ctx && ctx.locale && typeof ctx.locale.register === 'function' && typeof ctx.locale.bind === 'function') {
    ctx.effect(() => ctx.locale.register(EFFICIENT_UI_NS, EFFICIENT_UI_MESSAGES), 'dsh-efficient-ui: locale dictionaries')
    return ctx.locale.bind(EFFICIENT_UI_NS)
  }
  const format = (template, params) => {
    if (!params) return template
    return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
  }
  return (key, params) => {
    const lang = String(
      (typeof document !== 'undefined' && document.documentElement.lang) ||
      (typeof navigator !== 'undefined' && navigator.language) || 'en'
    ).toLowerCase()
    const dict = lang.startsWith('zh') ? EFFICIENT_UI_MESSAGES.zh : EFFICIENT_UI_MESSAGES.en
    const template = dict[key] !== undefined ? dict[key] : (EFFICIENT_UI_MESSAGES.en[key] !== undefined ? EFFICIENT_UI_MESSAGES.en[key] : key)
    return format(template, params)
  }
}
