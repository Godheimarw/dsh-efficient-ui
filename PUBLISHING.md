# 发布流程（dsh-efficient-ui）

发布分两部分：**npm 发布**（用户可 `dsh plugin add dsh-efficient-ui`）和 **市场收录**
（在 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提 PR，通常一天内生效）。

## 准备

- 一个 GitHub 账号
- 一个 npm 账号（https://www.npmjs.com/signup，可用 GitHub 登录）
- 本目录已完成 `git init` 和首次提交（见文末命令），只需建远程仓库并推送

## 第一步：在 GitHub 建公开仓库

1. 打开 https://github.com/new
2. Repository name 填 `dsh-efficient-ui`，选 **Public**
3. **不要**勾选 Add a README / .gitignore / license（本地已有文件，避免冲突）
4. 点击 Create repository

## 第二步：关联远程并推送

把 `<OWNER>` 换成你的 GitHub 用户名：

```bash
cd "/data/802_DSH_AI/200_DSH平台/03_插件与补丁/plugins/dsh-efficient-ui"
git remote add origin https://github.com/<OWNER>/dsh-efficient-ui.git
git push -u origin main
```

如果已经设置过 remote，用 `git remote set-url origin ...`。

## 第三步：补 repository 字段

编辑 `package.json`，把下面的 `<OWNER>` 换成你的用户名，加在 `"license": "MIT",` 后面：

```json
  "repository": {
    "type": "git",
    "url": "git+https://github.com/<OWNER>/dsh-efficient-ui.git"
  },
  "homepage": "https://github.com/<OWNER>/dsh-efficient-ui#readme",
  "bugs": {
    "url": "https://github.com/<OWNER>/dsh-efficient-ui/issues"
  },
```

然后提交并推送：

```bash
git add package.json
git commit -m "Add repository metadata"
git push
```

## 第四步：发布到 npm

```bash
cd "/data/802_DSH_AI/200_DSH平台/03_插件与补丁/plugins/dsh-efficient-ui"

# 1. 确认打包内容（应只有 9 个文件）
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
# 应输出 1.0.0
```

> 注意：DSH 的 `dsh plugin add` 在发布后 24 小时内可能仍解析到旧版本，要立刻测试请写明确版本：
> `dsh plugin --profile <profile> add dsh-efficient-ui@1.0.0`

## 第五步：上架插件市场（仓库满 1 天后）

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
3. `git add -A && git commit -m "Release vX.Y.Z" && git push`
4. `npm publish --access public`
5. 市场列表无需重新提 PR，会按 npm 版本自动更新（若描述/分类需要调整再改 yml）

## 本地 git 命令（已执行）

```bash
git init -b main
git add -A
git commit -m "Initial release"
```
