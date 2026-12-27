# 发布流程（dsh-efficient-ui）

发布分两部分：**npm 发布**（用户可 `dsh plugin add dsh-efficient-ui`）和 **市场收录**
（在 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提 PR，通常一天内生效）。

## 准备

- 一个 GitHub 账号
- 一个 npm 账号（https://www.npmjs.com/signup，可用 GitHub 登录）
- 本目录已完成 `git init` 和首次提交（见文末命令），只需建远程仓库并推送

## 第一步：在 GitHub 建公开仓库（已完成）

- 仓库已创建：https://github.com/Godheimarw/dsh-efficient-ui （Public）
- 代码已通过 GitHub API 上传（19 个文件，main 分支）

## 第二步：关联远程并推送（已完成）

本地已设置 remote：

```bash
git remote add origin https://github.com/Godheimarw/dsh-efficient-ui.git
```

由于当前网络访问不了 github.com，代码更新通过 GitHub API（token 存在 `~/.config/dsh-efficient-ui/github-token`）上传。

## 第三步：补 repository 字段（已完成）

`package.json` 已加入 `repository` / `homepage` / `bugs`，指向 `Godheimarw/dsh-efficient-ui`。

## 第四步：发布到 npm（已完成）

- npm 包已发布：https://www.npmjs.com/package/dsh-efficient-ui （当前版本 1.5.0）
- 后续发布需要 npm 2FA（OTP）或开启 "Bypass 2FA" 的 Granular Access Token；token 保存在 `~/.config/dsh-efficient-ui/npm-token`。
- 当前 token 为 Granular Access Token「dsh-efficient-ui publish」（仅 `dsh-efficient-ui` 包、Read and write、开启 Bypass 2FA、90 天有效，2026-12-27 创建）。npm 公告此类可绕过 2FA 直接发布的 token 将于 2027 年 1 月被撤销；之后发布需带 `--otp` 或改用 Trusted Publishing。
- 发布命令返回 202 Accepted 时表示正在后台处理，通常几十秒到几分钟后 `dist-tags` 才会更新。

以下命令保留给以后发新版本：

```bash
cd "/data/602_AI_Project/高效插件开发/dsh-efficient-ui"

# 1. 确认打包内容（应只有 15 个文件）
npm pack --dry-run

# 2. 登录 npm（首次会打开浏览器或要求输入用户名/密码/一次性验证码）
npm login

# 3. 确认当前登录账号
npm whoami

# 4. 发布
npm publish --access public
```

发布后确认：

```bash
npm view dsh-efficient-ui version
# 应输出 1.5.0
```

> 注意：DSH 的 `dsh plugin add` 在发布后 24 小时内可能仍解析到旧版本，要立刻测试请写明确版本：
> `dsh plugin --profile <profile> add dsh-efficient-ui@1.0.0`
> `dsh plugin --profile <profile> add dsh-efficient-ui@1.3.2`

## 第五步：上架插件市场（仓库创建满 1 天后，即 2026-12-20 19:00 之后）

要求：GitHub 仓库创建满 1 天、公开、包含真实可用代码、`package.json` 声明了
`dsh.bundle`（当前已满足）。

1. Fork https://github.com/awesome-dsh-plugin/awesome-dsh-plugin
2. 在你 fork 的仓库里新增文件 `data/plugins/<OWNER>__dsh-efficient-ui.yml`，内容参考
   本目录的 `publish/awesome-dsh-plugin-entry.yml`，把 `OWNER` 替换成你的 GitHub 用户名
3. 提交并推送，然后向 `awesome-dsh-plugin/awesome-dsh-plugin` 的 `main` 分支提 PR：
   - 标题：`Add <OWNER>/dsh-efficient-ui`
   - 一个 PR 只加这一个文件
4. 等待 CI 校验和人工合并，通常一天内生效

## 以后更新版本

1. 修改代码并 `node build.mjs` 重新生成 `client.js`
2. 修改 `package.json` 的 `version`（遵循 semver，例如 1.0.0 → 1.0.1）
   - 1.5.0 开启「会话左对齐」时隐藏 DSH 0.4.0 右上角环境面板，把环境信息（工作区、主目录、执行主机、编辑工作区入口）迁到会话顶栏右下方并按会话框宽度逐级收缩，同时移除已被取代的「会话工作区标签」；1.4.0 新增「新会话右侧栏记忆」模块（记住上次手动展开/折叠右侧栏，可在高效UI设置中开关）；1.3.2 放宽 DSH 兼容范围到 `>=0.3.0-rc.1`，并整合新会话选项区遮挡、右侧栏宽度记忆、右侧分割线与宽 dock 拉伸等修复；1.3.1 改进 README「会话左对齐」对比截图（收起右侧栏重新截取）；1.3.0 新增「分割线悬停发光」，修复左右侧栏分割线拖动与三分栏布局，并改进多环境兼容性；1.2.0 为整合发布：新增「会话标题完整显示」与「会话工作区标签」。
3. `git add -A && git commit -m "Release vX.Y.Z" && git tag vX.Y.Z && git push --follow-tags`
4. `npm publish --access public`
5. 市场列表无需重新提 PR，会按 npm 版本自动更新（若描述/分类需要调整再改 yml）

## 本地 git 命令（已执行）

```bash
git init -b main
git add -A
git commit -m "Initial release"
```
