# Scout 部署与发版指南

> 开发者内部文档，不属于官网对外页面。

## 一、当前架构

| 用途 | 地址 | 说明 |
|---|---|---|
| 官网（主） | https://scout-browser.pages.dev/ | Cloudflare Pages，国内首屏约 1 秒 |
| 官网（备） | https://ljw1234100.github.io/scout-browser/ | GitHub Pages，国内大文件很慢 |
| 安装包（主） | 魔搭数据集 `Lkj13542828560/scout-browser` | 国内实测 27 MB/s，85 MB 约 3 秒 |
| 安装包（备） | GitHub Releases | 海外用户 |
| 自动更新源 | 魔搭 `resolve/master/` 目录 | electron-updater generic |
| 意见反馈 | GitHub Issues | 匿名可提 |

安装包下载页内置四条线路：高速线路（魔搭）、国内加速 A/B（GitHub 反代）、GitHub 官方。
默认走高速线路，任一条失效可在页面上切换，不会断下载。

## 二、发新版本（按顺序做）

### 1. 改版本号与输出目录

`package.json`：

```json
"version": "1.0.2"
```

同时把 `build.directories.output` 换成新目录（如 `dist_103`）。
每次换目录是为了避开上一次 `win-unpacked/resources/app.asar` 被系统进程占用导致的 EBUSY 失败。

### 2. 打包

```bash
npm run dist
```

产物在 `dist_103/`：
- `Scout-1.0.2-Setup-x64.exe`
- `latest.yml`
- `Scout-1.0.2-Setup-x64.exe.blockmap`

`Scout-1.0.2-Portable-x64.exe` 是便携版，不参与自动更新，可不发布。

### 3. 确认更新源已写入包内

打开 `dist_103/win-unpacked/resources/app-update.yml`，内容必须是：

```yaml
provider: generic
url: https://www.modelscope.cn/datasets/Lkj13542828560/scout-browser/resolve/master
updaterCacheDirName: scout-browser-updater
```

如果这里还是 `provider: github`，说明 `package.json` 的 `build.publish` 改回旧值了，先修正再发。

### 4. 上传到魔搭

```bash
D:\msvenv\Scripts\modelscope.exe upload Lkj13542828560/scout-browser "dist_103\Scout-1.0.2-Setup-x64.exe" --repo-type dataset
D:\msvenv\Scripts\modelscope.exe upload Lkj13542828560/scout-browser "dist_103\latest.yml" --repo-type dataset
```

**顺序不能反：先传 exe，最后传 latest.yml。**
latest.yml 一旦上线，所有 1.0.1 及以上客户端就会立刻收到更新，所以必须在安装包已经可下载之后再传它。

### 5. 改官网

`site/install.html` 要改 5 处：

1. `<h1>下载 Scout 1.0.2</h1>`
2. `hash-box` 里的 SHA-256、文件名、字节数
3. `GH_URL` 指向新的 GitHub Release 直链
4. `MS_URL` 指向新的魔搭直链
5. `a.download` 里的文件名

`site/index.html` 要改 2 处：`.tag` 里的版本号、`.video-cap` 里的版本号。

SHA-256 与字节数这样取：

```bash
certutil -hashfile "dist_103\Scout-1.0.2-Setup-x64.exe" SHA256
(Get-Item "dist_103\Scout-1.0.2-Setup-x64.exe").Length
```

### 6. 部署官网

```bash
wrangler pages deploy site --project-name=scout-browser --branch=main
```

GitHub Pages 备份：把 `site/index.html`、`site/install.html` 复制到仓库根目录后提交到 `main`。

### 7. 发 GitHub Release

仓库 Releases → Draft a new release：
- Tag 填 `v1.0.2`（可用 `?tag=v1.0.2&title=Scout%201.0.2` 参数预填，比下拉点选可靠）
- 上传同一个 `Scout-1.0.2-Setup-x64.exe`
- Publish

## 三、自动更新机制

- 客户端启动 8 秒后静默检查，设置里也可手动检查，发现新版本弹窗提示
- 已设 `autoDownload = false`，需用户确认后才下载，下载完再提示重启安装
- 已设 `disableDifferentialDownload = true`，每次下载完整包（魔搭 CDN 支持 Range，但差量在本项目收益不大）
- 便携版（`PORTABLE_EXECUTABLE_FILE`）和开发模式会跳过更新检查

**重要**：1.0.0 的更新源指向 GitHub Releases，国内连不通，所以 1.0.0 用户收不到任何自动更新。
他们必须手动安装一次 1.0.1 或更高版本，之后才能自动更新。

## 四、当前版本校验值

```
1.0.1  Scout-1.0.1-Setup-x64.exe  89325859 字节
SHA-256: 0e42d5f19050b91a9f90fc746f157b65a845b0af7fc9fa112510107e3dedf6a3
```

## 五、合规检查清单

- [x] 官网标注个人开发者、无 Windows 签名说明
- [x] 隐私政策（无数据收集声明）
- [x] LineDogPet Apache-2.0 版权声明（NOTICE.txt + LICENSE-APACHE-2.0.txt）
- [x] 宣传片配乐代码原创、素材来源声明
- [x] 移除硬编码 API Key
- [x] 统一 opencode，无自定义模型通道
- [x] SHA-256 已填入安装页

## 六、安全说明

"没有任何安全漏洞"是绝对化目标，无法数学保证。当前已做：
- 移除硬编码密钥
- 关闭不必要的自定义 API 通道（减少攻击面）
- 数据本地化，无服务端
- 安装页提供 SHA-256 供用户校验完整性

建议后续定期 `npm audit` 检查依赖漏洞。
