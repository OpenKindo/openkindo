# OpenKindo GitHub 源码发布

云效仓库用于日常开发。每次发布从当前 `HEAD` 导出公开快照，在 GitHub 公共仓库中形成一条版本提交，并创建同名标签和 Release。第一次使用空仓库，后续版本使用同一个仓库。

## 配置 GitHub 凭据

在 Windows 安装 GitHub CLI，例如运行 `winget install --id GitHub.cli -e`。登录有目标仓库写入权限的 GitHub 账户，在浏览器里授权，再让 HTTPS Git 使用 GitHub CLI 的凭据。

```powershell
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git --hostname github.com
gh auth status --hostname github.com
```

Windows 上通常由系统凭据存储保管登录凭据。GitHub CLI 提示凭据存储不可用时，先恢复系统凭据存储再登录。命令参数只填写仓库和版本号。切换已登录的账号使用 `gh auth switch --hostname github.com`，退出使用 `gh auth logout --hostname github.com`。

## 发布版本

1. 在 GitHub 新建空的公共仓库，首次发布前提交项目 `LICENSE`，确认公开源码和附带的第三方文件可以分发。配置 Git 的提交姓名和邮箱。用于公开提交的邮箱可以选择 GitHub 账号的 `noreply` 邮箱。
2. 在云效工作区提交要发布的变更。把 GitHub 仓库地址 `https://github.com/OWNER/REPO` 末尾的两个名称作为 `OWNER/REPO`，先预演并检查控制台列出的公开文件。

   ```powershell
   pnpm publish:github OWNER/REPO v0.1.0 --dry-run
   ```

3. 发布相同的版本。

   ```powershell
   pnpm publish:github OWNER/REPO v0.1.0
   ```

脚本从已提交内容导出，排除根目录 `.agents/` 和 `docs/`，保留开发者站 `apps/docs/`。它把内部文档链接转成普通文字，并提取构建与契约校验所需的 Platform 模块字段。预演和正式发布都在临时目录运行 `pnpm install --frozen-lockfile` 和 `pnpm verify`。预演可离线使用已缓存的依赖，且无需 GitHub 登录。

正式发布会先检查目标仓库。遇到 HTTP 404 时，使用 `gh repo view OWNER/REPO` 核对仓库是否已创建、名称是否正确，以及当前 GitHub 账号是否有访问权限。

正式发布验证通过后，把版本提交和标签一起推送，再创建 GitHub Release。版本号例如 `v0.1.0` 或 `v0.2.0-rc.1`。如果推送成功后创建 Release 失败，保持同一源码和版本号重跑即可。内容有差异时使用新版本号。公共仓库收到的代码改动应先合入云效，再随下一版发布。

[GitHub CLI 登录](https://cli.github.com/manual/gh_auth_login) · [Git 凭据配置](https://cli.github.com/manual/gh_auth_setup-git)
