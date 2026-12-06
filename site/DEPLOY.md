# Scout 官网部署与自动更新指南

> 给你（开发者）看的操作说明，不属于官网对外页面。
> 已按 GitHub 用户名 `ljw1234100` 配置完毕，无需再替换占位符。

## 一、账号信息

- GitHub 用户名：`ljw1234100`
- 官网仓库：`https://github.com/ljw1234100/scout-browser`
- 官网地址：`https://ljw1234100.github.io/scout-browser/`
- 反馈地址：`https://github.com/ljw1234100/scout-browser/issues`
- 更新源：`https://github.com/ljw1234100/scout-browser/releases`

一个 GitHub 账号解决官网 + 更新 + 反馈三件事，全部免费、长期稳定。

## 二、部署步骤（约 15 分钟）

### 1. 创建仓库
1. 登录 GitHub（账号 `ljw1234100`）
2. 新建**公开**仓库，名称：`scout-browser`
3. 暂时不要初始化 README（保持空仓库）

### 2. 发布官网
在本项目 `site/` 目录执行：
```bash
cd "C:/Users/Ljw12/Desktop/liulanqi AI/site"
git init
git add .
git commit -m "Scout 官网"
git branch -M main
git remote add origin https://github.com/ljw1234100/scout-browser.git
git push -u origin main
```
然后到 GitHub 仓库 Settings → Pages → Build and deployment：
- Source 选 `Deploy from a branch`
- Branch 选 `main` / `/ (root)`
- 保存

约 1-2 分钟后访问 `https://ljw1234100.github.io/scout-browser/` 验证。

### 3. 发布安装包与自动更新
回到项目根目录构建：
```bash
cd "C:/Users/Ljw12/Desktop/liulanqi AI"
unset CODEBUDDY_SESSION_ID CLAUDE_SESSION_ID
npm run dist
```
产物在 `dist_100/`。然后在 GitHub 仓库：
1. Releases → Create a new release
2. Tag：`v1.0.0`，Title：`Scout 1.0.0`
3. 上传这三个文件：
   - `dist_100/Scout-1.0.0-Setup-x64.exe`
   - `dist_100/latest.yml`
   - `dist_100/Scout-1.0.0-Setup-x64.exe.blockmap`（可选，加速增量更新）
4. 点击 Publish release

之后 Scout 内 electron-updater 会自动检查该 Release 并下载更新。
**以后发新版**：改 package.json version → 构建 → 新建 Release 上传 exe + latest.yml + blockmap。

### 4. 意见反馈
`site/feedback.html` 已配好 GitHub Issues 预填模板链接，用户可匿名提交。
Issue 模板在 `site/.github/ISSUE_TEMPLATE/feedback.yml`，push 后自动生效。

## 三、SHA-256 校验值（已填入）

安装页 `site/install.html` 已填入当前安装包校验值：
```
3db9ec190e614d3b05cbb63a54a9febec27d9fabfbdb536c73f1b02c191ccf73
```
若重新构建（内容变化），需更新：
```bash
certutil -hashfile "dist_100/Scout-1.0.0-Setup-x64.exe" SHA256
```
把结果替换 `install.html` 里 `hash-box` 的值。

## 四、合规检查清单

- [x] 官网标注个人开发者、无 Windows 签名说明
- [x] 隐私政策（无数据收集声明）
- [x] LineDogPet Apache-2.0 版权声明（NOTICE.txt + LICENSE-APACHE-2.0.txt）
- [x] 宣传片配乐代码原创、素材来源声明
- [x] 移除硬编码 API Key
- [x] 统一 opencode，无自定义模型通道
- [x] GitHub 用户名 ljw1234100 已配置
- [x] SHA-256 已填入安装页

## 五、安全说明

"没有任何安全漏洞"是绝对化目标，无法数学保证。本版本已做：
- 移除硬编码密钥
- 关闭不必要的自定义 API 通道（减少攻击面）
- 数据本地化，无服务端
- 安装页提供 SHA-256 供用户校验完整性

建议后续定期 `npm audit` 检查依赖漏洞。
