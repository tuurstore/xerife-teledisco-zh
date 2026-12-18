# Xerife TeleDisco — 开发说明 (v0.10.0 beta)

概览、下载、截图和编译方法：见 [README.md](README.md)。

## 重要编码规则

- 主进程中绝不在盘符上使用 `fs.*Sync`：主进程本身负责提供云盘文件，同步调用会阻塞一切（死锁）。使用 `fs.promises`。
- 应用密钥（`src/chave-api.dat`）由每次构建各自生成，**不进仓库**。用 `node build/definir-chave.js <api_id> <api_hash>` 写入。绝不使用 Telegram 官方应用的密钥。
- 发布的应用中不含任何个人数据：手机号示例始终为 `+55 00 00000-0000`。
- `vendor/rclone.exe` 和 `vendor/winfsp.msi` 会嵌入 .exe，但不进 git。
- 应用数据：安装版 → `%APPDATA%\xerife-teledisco\dados`；便携版 → .exe 旁的 `TeleDisco-dados`（其中的 `registro.log` 有助于排查问题）。

## 命令

- `rodar.bat` — 开发模式
- `npm test` — 测试（同步、文件夹、登录/缓存、图标，以及用模拟存储运行的真实磁盘测试；后者需要 WinFsp）
- `build.bat` — 生成 `dist\Xerife-TeleDisco-<版本>-instalador.exe` 和 `-portatil.exe`
- `publicar-github.ps1` — 上传代码并发布含两个 .exe 的 Release（文件名固定，供 "latest" 链接使用）

## 更新历史

- **0.10.0 beta**（2026/12/06）— **直接上传**：rclone 使用 `--vfs-cache-mode=off`（已测试：资源管理器、copy、robocopy、Copy-Item 和 CopyFileEx 均可用；"minimal" 会因 Windows 以读写方式打开而把所有内容写入磁盘），服务器以流式将 PUT 发送到 Telegram（`telegram.js` 中的 `novoEnvio`：512 KB 的 SaveFilePart/SaveBigFilePart，6 个并发，无临时文件；无 Content-Length 时用 `-1` 直到最后一片）。选项"使用磁盘缓存"（旧模式 full），可选择大小和**缓存文件夹**；加载缓存大小可选（0 至 10 GB）。**可选加密**（`src/cifra.js`）：每文件 AES-256-CTR，主密钥用密码（scrypt + GCM）封装后存入索引的 `meta.cifra`，密钥通过 DPAPI 保存在电脑上（`chaveCifra`）；在 Telegram 中为随机名称 `.tdc`，说明以 `🔒` 开头。**同步定时任务**：间隔（5 分钟至 24 小时）或每日固定时间。登录保持更稳健：解密失败的密钥原样保留在文件中，`config.json.bak`，DPAPI 不可用时用本地 AES-GCM 加密。应用、README 和 Release 中加入测试版警告。新增测试 `test-envio-cifra.js`。
- **0.9.3**（2026/12/04）— "文件夹 = 私有频道"列表的名称和状态对齐（CSS `.conv` 改用 `div`）。GitHub 发布：含截图的 README、LICENCA.txt、`vendor/` 中的 rclone 许可。
- **0.2.4**（2026/11/27）— 适配 my.telegram.org 的新版布局读取密钥；应用已存在时不再重复创建（每账户仅 1 个）；窗口读取页面文本并自动关闭；找不到密钥时保存 dadosmytg-pagina.txt（用于诊断）。
- **0.3.0**（2026/11/28）— 应用密钥嵌入 src/chave-api.dat（不进仓库）：应用直接进入二维码/手机号登录，无激活界面；/apps 页面读取器也支持 data-value。
- **0.4.0**（2026/11/28）— **同步**：把所选收藏消息、群组和频道的文件导入 `\Telegram\<对话>\<照片|视频|音乐|文档|程序|压缩包|其他>`，不重新上传（分片保存 `chat` + `msgId`；在云盘中删除绝不会删除原始消息）。按每个对话的 `lastId` 增量同步，每 15 分钟自动执行。**多台电脑**：频道中的索引每 1 分钟及每次备份前合并（三方合并，基准在 `dados\indice-base.json`）；对话选择随索引一起保存（`meta.sync`）。测试：`test/test-sync.js`。
- **0.5.0**（2026/11/28）— 发布版：仅二维码或手机号登录（无激活界面；移除 my-telegram.js 和官方页面窗口）。使用通用手机号示例（+55 00 00000-0000），手机号登录时显示号码预览，应用中无任何个人数据。每个人使用自己的账户：频道、索引和会话只保存在本人电脑/账户。
- **0.6.0**（2026/11/28）— 内置 WinFsp 2.2（`vendor/winfsp.msi`，由 Navimatics 签名；许可见 `vendor/LICENSE-winfsp.txt`）。安装程序在缺少时安装 WinFsp（`build/installer.nsh`）；应用（含便携版）首次挂载时自动安装，并有"安装 WinFsp"按钮，随后以完整模式重新挂载。
- **0.7.0**（2026/11/28）— **文件夹 = 私有频道**（`src/pastas.js`，索引中的 `meta.pastas`）：每个根级文件夹（除 \Telegram）都获得一个私有频道，其中文件（含子文件夹；分片带 `chat` + `dono: true`）进入该频道。你自己的私有频道（broadcast、创建者、无 @）会变成文件夹，包括手机上创建的；频道中的发送内容出现在文件夹（说明"📁 /路径" = 从云盘发送：仅 10 分钟后按原路径导入），频道中删除的会从文件夹移除，重命名文件夹 <-> 重命名频道，把文件移入文件夹会转发到其频道（不重新上传）。删除整个文件夹只会解除关联（频道保留）；"同步"页签中的"恢复"。已有文件夹首次运行时补建频道（`meta.pastasMigradas`）。每 2 分钟一轮；完整同步（15 分钟）时检查删除项。测试：`test/test-pastas.js`。
- **0.8.0**（2026/11/28）— **真正的登录保持**：应用以"重连中"启动（新状态），期间界面不启动二维码（此前二维码会打断重连）；二维码/手机号使用空会话客户端，不删除已保存会话；启动时无网络会自动重试（5 秒、10 秒…直到 30 秒）；仅当 Telegram 表示会话结束才要求登录（`sessaoValida`）。"用其他账户登录"按钮。**加载缓存**（`src/previas.js`、`dados\previas`、上限 1 GB，删除最旧项）：保存每个文件的首段 1 MB 及视频末段；列取文件夹（PROPFIND）时批量获取消息数据，并在后台下载照片/视频/音乐/PDF/Office/exe 的预览（3 个并发，打开的文件夹优先）。选项中的"清理加载缓存"按钮。测试：`test/test-login-cache.js`。
- **0.9.0**（2026/11/28）— **快速图标和缩略图**。缓慢的原因：Windows 读取每个文件约 64 KB 来绘制图标，但 rclone 预取 16 MB（`--buffer-size`），服务器每文件并行下载 4 个分片——一个有 30 个文件的文件夹，会产生约 120 个并发 Telegram 请求。现在 `--buffer-size=1M`，`readRange` 从 1 个分片开始，仅在连续读取（复制/视频）时加速到 4 个。`.exe/.dll`：读取 PE 头并保存含图标的分片（资源段，大 exe 中位于末尾）。PDF/Office/EPUB/ZIP 保存末尾。**预加载器**（`src/miniaturas.js`）：独立的低优先级 PowerShell 进程，通过 Windows（IShellItemImageFactory）逐个请求整个云盘的缩略图/图标，结果保存在 Windows 的 thumbcache/iconcache 中。打开的文件夹优先；进度在 `dados\miniaturas.json`。选项中可关闭。测试：`test/test-icones.js`。
- **0.9.1**（2026/11/28）— 加载缓存和缩略图预加载器的下载在界面上隐藏（仅显示超过 8 MB 的下载，即真正的复制/打开大文件）。`Engine._atividadeVisivel`。
- **0.9.2**（2026/11/28）— 登录时 `me()` 和 `ensureChannel()` 带有超时（30 秒 / 60 秒）：若 Telegram 无响应，会重连并重试，而不是停留在"正在登录..."。

- **0.2.3**（2026/11/27）— 在 my.telegram.org 创建应用时模拟浏览器（referer /apps，名称不含 "Tele"），将响应记录到日志；若 Telegram 拒绝，则在应用内打开已登录并填好的官方页面（单击一次 Create application）；无需重新输入验证码。

- **0.2.2**（2026/11/26）— 去掉区号前的 0（+55 0 92...），发送前显示号码预览，校验不完整号码而不消耗 Telegram 的尝试次数。

- **0.2.1**（2026/11/26）— 接受任意格式的手机号（无国家码时按 +55 处理），错误显示在界面和日志中。

- **0.2.0**（2026/11/26）— 二维码（默认）或手机号登录，内置应用密钥，
  登录后立即自动挂载，自动选择空闲盘符。

- **0.1.0**（2026/11/26）— 首个版本：登录、私有频道、挂载磁盘、> 2 GB 分片，
  索引在频道中备份、系统托盘、安装版 + 便携版。
