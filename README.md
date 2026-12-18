<p align="center">
  <img src="assets/icon.png" width="128" alt="Xerife TeleDisco 标志">
</p>

<h1 align="center">Xerife TeleDisco · 中文汉化版</h1>

<p align="center">
  <b>把 Telegram 变成 Windows 上的无限硬盘。</b><br>
  在文件资源管理器中出现一个盘符（例如 <code>T:</code>），所有文件保存在你自己 Telegram 账户的私有频道中。
</p>

> **关于本汉化版：** 这是 [XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco) 的简体中文汉化版本，仅翻译界面文字、日志与文档，程序逻辑与原版完全一致。原作者 **Xerife Tech**，署名与许可协议均按原样保留。本汉化版非官方、与原作者无关联。
>
> **已向原作者报备：** 已在原项目 [Issue #9](https://github.com/XerifeTech-code/xerife-teledisco/issues/9) 中公开说明本汉化版的性质（非官方、免费、不冒充原版）。本汉化版无意侵犯原作者权利；**若原作者不同意，将按其要求移除本仓库及发布内容**。

<p align="center">
  <img src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-0.10.0%20beta-22E1FF?style=for-the-badge" alt="版本 0.10.0 beta">
  <img src="https://img.shields.io/badge/%E7%8A%B6%E6%80%81-%E6%B5%8B%E8%AF%95%E4%B8%AD-FF4D7D?style=for-the-badge" alt="测试中">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2B2B2B?style=for-the-badge&logo=windows" alt="Windows 10 和 11">
  <img src="https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-3DFF9A?style=for-the-badge" alt="简体中文">
  <img src="https://img.shields.io/badge/%E4%BB%B7%E6%A0%BC-%E5%85%8D%E8%B4%B9-FFD34D?style=for-the-badge" alt="免费">
</p>

<p align="center">
  <a href="https://github.com/tuurstore/xerife-teledisco-zh/releases/download/v0.10.0-zh/Xerife-TeleDisco-0.10.0-instalador.exe"><b>⬇ 下载安装版</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/tuurstore/xerife-teledisco-zh/releases/download/v0.10.0-zh/Xerife-TeleDisco-0.10.0-portatil.exe"><b>⬇ 下载便携版</b></a> &nbsp;·&nbsp;
  <a href="https://www.youtube.com/@xerifetech">▶ Xerife Tech 频道</a>
</p>

> [!WARNING]
> ### ⚠️ 测试版本：请只用可以丢失的文件测试
> TeleDisco 仍处于早期阶段。这是**最初的版本之一**，**尚在测试中**，可能存在尚未被发现的问题。
>
> **黄金法则：只放入你即使丢失也无所谓的文件。** 不要放入家庭照片、个人证件、工作成果或某样东西的唯一备份。请先用副本和不重要的文件测试，重要文件请在别处也保留一份。
>
> 欢迎使用、测试并反馈，帮助它变得适合日常使用。正式版发布后，此提示会移除。

![Xerife TeleDisco：让 Telegram 变成你电脑上的无限硬盘](docs/imagens/00-capa.png)

---

## 目录
- [它是什么](#它是什么)
- [下载与安装](#下载与安装)
- [功能特性](#功能特性)
- [图文导览](#图文导览)
- [内部原理](#内部原理)
- [Telegram 官方密钥（API）](#telegram-官方密钥api)
- [常见问题](#常见问题)
- [从源码编译](#从源码编译)
- [项目结构](#项目结构)
- [安全与隐私](#安全与隐私)
- [许可与致谢](#许可与致谢)

---

## 它是什么

**Xerife TeleDisco** 把 Telegram 挂载为 Windows 上的一块**磁盘**。登录后，资源管理器里会出现 **TeleDisco (T:)** 盘，就像一个 U 盘：你可以正常地复制、打开、重命名和删除文件。背后，每个文件都变成私有频道 **Xerife TeleDisco** 中的一条消息，该频道会在你的账户中自动创建。

Telegram 不限制你可存储的总空间，只限制单个文件的大小（2 GB）。TeleDisco 会自动把大文件拆分成多个部分，因此对你而言就是**空间无限、无大小限制**。

![主界面：T: 盘已挂载，7085 个文件、45 个文件夹及正在进行的传输任务](docs/imagens/01-unidade-montada.png)

## 下载与安装

| 文件 | 适用人群 |
|---|---|
| [**Xerife-TeleDisco-Instalador.exe**](https://github.com/tuurstore/xerife-teledisco-zh/releases/download/v0.10.0-zh/Xerife-TeleDisco-0.10.0-instalador.exe) | 带快捷方式安装，随 Windows 启动，并自动安装 WinFsp |
| [**Xerife-TeleDisco-Portatil.exe**](https://github.com/tuurstore/xerife-teledisco-zh/releases/download/v0.10.0-zh/Xerife-TeleDisco-0.10.0-portatil.exe) | 免安装直接运行；数据保存在 .exe 旁的 `TeleDisco-dados` 文件夹 |

1. 下载上面任一文件（或在 [Releases](https://github.com/tuurstore/xerife-teledisco-zh/releases) 查看所有版本）。
2. 如果出现"Windows 已保护你的电脑"，点击**更多信息 › 仍要运行**（本程序没有购买数字签名）。
3. 如果 Windows 请求安装 **WinFsp**（用于创建盘符的驱动）的权限，点击**是**。
4. 用手机上的 Telegram 扫描二维码。完成：云盘会自动出现。

**系统要求：** Windows 10 或 11（64 位），以及一个 Telegram 账户。

## 功能特性

- **登录简单：** 二维码（默认）或手机号，支持两步验证。无需注册或配置密钥。
- **登录保持：** 打开程序及重启电脑后自动登录；无网络时持续重试且不丢失登录状态。
- **资源管理器中的磁盘：** 盘符可自选，自动挂载。
- **直接上传，不占满 C 盘（新）：** 复制到云盘时，文件直接上传到 Telegram，本地不留临时副本或缓存。可能较慢，但不占空间。需要更快速度的用户可开启**使用磁盘缓存**模式（复制快、可直接编辑文件），并选择缓存大小和位置，甚至放到其他磁盘。
- **可选加密（新）：** 在选项中开启后，每个文件在上传到 Telegram 前先在你的电脑上加密（AES-256）。那里只有一个随机名称的乱码文件：任何人都打不开，Telegram 自己也不行。只有用 TeleDisco、你的账户和你的密码才能打开。
- **同步定时任务（新）：** 可设为每 5 分钟到每天一次，或每天的指定时间同步。
- **任意大小文件：** 自动拆分为最大 2 GB 的分片，你无需感知。
- **移动、重命名、复制都无需重新上传：** 只修改索引。
- **同步 Telegram 中已有的文件：** 从收藏消息、群组和频道导入，按照片、视频、音乐、文档、程序、压缩包和其他分类，不占额外空间。
- **文件夹 = 私有频道：** 在云盘中创建的每个文件夹都会变成私有频道，在手机上创建的每个私有频道也会变成文件夹。双向同步，重命名也同步。
- **多台电脑：** 在其他电脑上用同一账户登录，云盘完全一样；改动会被合并，不会互相覆盖。
- **快速图标和缩略图：** 加载缓存（大小可选，从关闭到 10 GB）及后台预加载照片、视频、PDF、文档缩略图和程序图标。
- **系统托盘：** 关闭窗口不会卸载磁盘；程序 quietly 在后台运行。
- **日志记录到文件**（`registro.log`）便于排查问题。

## 图文导览

| | |
|---|---|
| ![二维码登录](docs/imagens/02-login-qr-code.png) | ![手机号登录](docs/imagens/03-login-telefone.png) |
| **二维码登录：** Telegram › 设置 › 设备 › 连接设备。 | **手机号登录：** 通过 Telegram 应用或短信接收验证码。 |
| ![使用已保存的登录](docs/imagens/04-login-salvo.png) | ![要同步的对话](docs/imagens/05-sincronizar-conversas.png) |
| **登录保持：** 之后自动登录。 | **同步：** 选择从哪里导入文件。 |
| ![变成私有频道的文件夹](docs/imagens/06-pastas-canais.png) | ![缓存与缩略图选项](docs/imagens/07-opcoes-miniaturas.png) |
| **文件夹 = 私有频道**，带“恢复”功能。 | **选项：** 缓存大小、缓存位置和缩略图。 |
| ![直接上传或使用缓存](docs/imagens/10-opcoes-envio-direto.png) | ![可选加密](docs/imagens/11-opcoes-criptografia.png) |
| **直接上传：** 复制直接写入 Telegram，不在 C 盘缓存。 | **可选加密：** 只有你的密码能打开。 |
| ![同步定时任务](docs/imagens/12-sincronizar-agenda.png) | ![程序正在做什么的日志](docs/imagens/08-registro.png) |
| **定时任务：** 按间隔或每天指定时间。 | **日志：** 程序正在执行的一切操作。 |

> 图片使用了示例数据。

## 内部原理

![示意图：资源管理器、rclone + WinFsp 本地磁盘、TeleDisco 引擎与 Telegram 私有频道](docs/imagens/09-como-funciona.png)

```
Windows 资源管理器 ──► T: （WinFsp + rclone；直接上传，无磁盘缓存）
                              │ 127.0.0.1 上的 WebDAV（随机端口 + 令牌）
                              ▼
                     自建服务器 (src/webdav.js)
                       │ 索引：文件夹/文件 → 消息   (src/index-store.js)
                       ▼
                     Telegram — 私有频道 "Xerife TeleDisco"   (src/telegram.js, GramJS/MTProto)
```

- 每个文件都变成私有频道中的一条消息（文档）；超过 1.9 GB 会拆分成多个部分。
- **流式上传：** Windows 复制的字节以 512 KB 分片、并发方式发送到 Telegram，无需临时文件。只有 Telegram 确认后，文件才写入索引。
- **加密（可选）：** 每个文件使用随机主密钥做 AES-256-CTR 加密。索引中只保存用你密码（scrypt + AES-256-GCM）封装后的密钥；在电脑上由 Windows 保护（DPAPI）。CTR 模式允许打开任意片段（视频、缩略图），无需下载整个文件。
- **索引**保存在 `dados\indice.json`，也在频道中（置顶消息）。在新电脑上，程序会找到频道并恢复索引；两台电脑时，索引会做三方合并。
- 按需读取：打开视频不会下载整个文件。图标和缩略图只读取文件开头（`.exe` 还会读取图标所在的片段）。
- 本地服务器只接受来自 `127.0.0.1` 的连接，且每次挂载使用随机令牌。

## Telegram 官方密钥（API）

Xerife TeleDisco 基于 **Telegram 官方 API** 构建，也就是 Telegram 公开提供给开发者创建应用的那套 API（第三方客户端、机器人和备份工具都由此而来）。

要使用该 API，Telegram 要求每个应用在官方开发者门户 [my.telegram.org](https://my.telegram.org)（*API development tools*）**注册**。注册时，Telegram 会向应用提供由两个值组成的专属密钥：

| 值 | 说明 |
|---|---|
| `api_id` | 在 Telegram 中标识应用的数字 |
| `api_hash` | 与 `api_id` 配套的密钥字符串 |

Xerife TeleDisco 拥有以应用名 "Xerife TeleDisco" 在 my.telegram.org 注册的**自己的官方密钥**。实际上，这意味着：

- **连接是直接且官方的：** 程序通过官方协议（MTProto，使用 [GramJS](https://github.com/gram-js/gramjs) 库）与 Telegram 服务器通信，没有任何中间服务器。
- **它不会伪装成其他应用：** 不使用 Telegram 官方应用（Android、iPhone、桌面版）的密钥，那样违反条款并可能导致账户被封。
- **密钥标识的是程序，不是你：** 它不提供对任何账户的访问。每个人用自己的账户登录（二维码或 Telegram 验证码），会话只保存在本人电脑上。在手机上，**设置 › 设备**中会显示为一个已连接设备，可随时终止。
- **它内置在 Releases 页面的 `.exe` 中**，因此下载程序的用户只需登录，无需任何配置。

**为什么密钥不在这个仓库里？** API 条款要求开发者对自己的 `api_hash` 保密。如果密钥公开，任何人都能在其他程序中使用它，滥用可能导致 Telegram 封禁该密钥，使所有人的 TeleDisco 失效。因此 `src/chave-api.dat` 不纳入 git：从源码编译的人需在 my.telegram.org 注册自己的应用并写入自己的密钥（见[从源码编译](#从源码编译)）。

> Xerife TeleDisco 使用官方 API，但不是 Telegram 制作的应用，也不隶属于 Telegram。

## 常见问题

**是官方的吗？对我的账户安全吗？** 程序使用 Telegram 官方 API 和自己的密钥，已在 Telegram 开发者门户注册（见[Telegram 官方密钥](#telegram-官方密钥api)）。它不是 Telegram 的应用，但以 Telegram 允许并记录的方式连接。

**免费吗？** 是的。空间来自你的 Telegram 账户，它本身也是免费的。不需要 Premium。

**有别人能看到我的文件吗？** 不能。文件保存在你账户的私有频道中，没有公开链接。程序没有自己的服务器。

**卸载后会丢失文件吗？** 不会。一切仍在你的 Telegram 中；重新安装、用同一账户登录，云盘就会恢复原样。

**不适合做什么？** 不适合时刻变化的文件（数据库、已安装的游戏）。适合存储和查阅：照片、视频、文档、安装包、课程和备份。

**为什么复制到云盘变慢了？** 从 0.10 版起，复制**直接**写入 Telegram，不经过 C 盘缓存。Windows 的复制进度条显示的是真实上传速度。如果更喜欢快速复制（带磁盘缓存），请选择**选项 › 使用磁盘缓存**。

**忘记加密密码怎么办？** 加密文件任何人都无法恢复，Xerife Tech 也不行。因此它是可选的且默认关闭。请把密码记在安全的地方。

**需要 WinFsp 吗？** 它已随程序附带。没有它，程序会使用 Windows 原生模式，单文件上限 50 MB。

## 从源码编译

需要 **Node.js 20+** 和 Windows。

```powershell
git clone https://github.com/XerifeTech-code/xerife-teledisco.git
cd xerife-teledisco
npm install
```

1. **Telegram 应用密钥：** 在 [my.telegram.org](https://my.telegram.org) → *API development tools* 创建应用，写入你的 `api_id`/`api_hash`（会加密存入 `src/chave-api.dat`，该文件不进仓库）：
   ```powershell
   node build/definir-chave.js <api_id> <api_hash>
   ```
   不要使用 Telegram 官方应用的密钥（违反条款且可能导致封号）。
2. **辅助程序**放在 `vendor/`（因是二进制文件，不进仓库）：
   - `vendor/rclone.exe` — [适用于 Windows 64 位的 rclone](https://rclone.org/downloads/)（MIT）
   - `vendor/winfsp.msi` — [WinFsp 2.x](https://github.com/winfsp/winfsp/releases)（GPLv3，含 FLOSS 例外）
3. 运行与生成：
   - `rodar.bat` — 以开发模式打开
   - `npm test` — 测试（真实磁盘测试需要 WinFsp）
   - `build.bat` — 在 `dist\` 中生成安装版和便携版

## 项目结构

| 文件夹 / 文件 | 说明 |
|---|---|
| `main.js`, `preload.js` | Electron 主进程、系统托盘及与界面的安全桥接 |
| `renderer/` | 界面（HTML、CSS、JS） |
| `src/engine.js` | 总控：登录、索引、服务器、挂载、同步 |
| `src/telegram.js` | 与 Telegram 的连接（GramJS）、分片上传/读取、预览缓存 |
| `src/webdav.js` | 云盘使用的本地 WebDAV 服务器 |
| `src/index-store.js` | 文件夹和文件的索引 |
| `src/mount.js` | 用 rclone + WinFsp（或 `net use`）挂载 |
| `src/sync.js`, `src/pastas.js` | 对话同步及文件夹 = 私有频道 |
| `src/previas.js`, `src/miniaturas.js` | 加载缓存及图标/缩略图预加载器 |
| `src/cifra.js` | 文件可选加密（密码密钥保险箱，AES-256） |
| `test/` | 自动测试（`npm test`） |
| `build/` | 图标、安装脚本（WinFsp）及密钥写入器 |
| `docs/imagens/` | 本 README 使用的图片 |

重要编码规则：主进程中绝不在盘符上使用 `fs.*Sync`。主进程本身负责提供云盘文件，同步调用会阻塞一切。请使用 `fs.promises`。

## 安全与隐私

- **每个人使用自己的账户。** 频道、索引和会话只保存在使用者的电脑和账户中。
- **会话由 Windows 加密**（DPAPI，通过 Electron 的 `safeStorage`），并有配置文件备份。电脑丢了？在手机上**设置 › 设备**中终止会话。
- **文件可选加密**，使用你自己的密码：连 Telegram 也无法打开内容。
- **程序从不索取你的账户密码**，只需要 Telegram 验证码或两步验证密码（如果你设置了）。
- **无遥测**，也没有 Xerife Tech 的服务器介入：电脑直接与 Telegram 通信。
- **测试版本：** TeleDisco 仍在测试中。不要把它作为重要文件的唯一存放处。Telegram 也不是为备份而设计的：不可替代的文件请在多处保留副本。

## 许可与致谢

免费供个人和工作使用；详见 [LICENCA.txt](LICENCA.txt)。不隶属于 Telegram。

使用到的组件：[Electron](https://www.electronjs.org/)、[GramJS](https://github.com/gram-js/gramjs)（MIT）、[rclone](https://rclone.org/)（MIT）和 [WinFsp](https://winfsp.dev/)（GPLv3，含 FLOSS 例外；许可见 `vendor/LICENSE-winfsp.txt`）。

原作者 **Xerife Tech** · [youtube.com/@xerifetech](https://www.youtube.com/@xerifetech)

简体中文汉化：本 fork 仓库。汉化不改变原许可条款，原作者署名与许可协议完整保留。
