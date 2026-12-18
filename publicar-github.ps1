# 将 Xerife TeleDisco 发布到 GitHub：代码 + README，并在 Releases 页面发布安装版和便携版
# 使用固定文件名（Xerife-TeleDisco-Instalador.exe / Xerife-TeleDisco-Portatil.exe）。这样链接
#   https://github.com/<conta>/xerife-teledisco/releases/latest/download/Xerife-TeleDisco-Instalador.exe
# 始终指向最新版本。
# 用法：先运行 build.bat，再运行：  .\publicar-github.ps1
param([string]$Repo = "xerife-teledisco")
$ErrorActionPreference = "Continue"   # gh 会将警告写入 stderr；PowerShell 5.1 会将其当作错误
Set-Location $PSScriptRoot

$Versao = (Get-Content package.json -Raw -Encoding UTF8 | ConvertFrom-Json).version
$inst = "dist\Xerife-TeleDisco-$Versao-instalador.exe"
$port = "dist\Xerife-TeleDisco-$Versao-portatil.exe"
if (-not (Test-Path $inst) -or -not (Test-Path $port)) { "dist\ 中缺少版本 $Versao 的 .exe（请运行 build.bat）"; exit 1 }

# 安全：应用密钥和登录数据绝不进入仓库
$proibidos = git ls-files 2>$null | Select-String -Pattern 'chave-api\.dat$|TeleDisco-dados|config\.json$|registro\.log$'
if ($proibidos) { "已停止：git 中发现敏感文件：$proibidos"; exit 1 }

gh auth status | Out-Null
$login = gh api user --jq .login
$id = gh api user --jq .id
"账户：$login  |  版本 $Versao"

if (-not (Test-Path ".git")) { git init -b main | Out-Null }
git config user.name "Xerife Tech"
git config user.email "$id+$login@users.noreply.github.com"   # GitHub 隐私邮箱
git add -A
$proibidos = git diff --cached --name-only | Select-String -Pattern 'chave-api\.dat$|TeleDisco-dados|config\.json$|registro\.log$'
if ($proibidos) { "已停止：提交中发现敏感文件：$proibidos"; exit 1 }
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -q -m "Xerife TeleDisco $Versao 中文汉化" -m "直接上传无 C 盘缓存、清理旧缓存、文件可选加密、同步定时任务、缓存大小和位置可选、登录保持更稳健、测试版警告。" }

$desc = "把 Telegram 变成 Windows 上的无限硬盘：资源管理器中的磁盘、二维码登录、文件夹变私有频道、同步与多电脑支持。简体中文汉化版。原作者 Xerife Tech。"
$existe = gh repo view "$login/$Repo" --json name 2>$null
if (-not $existe) {
    gh repo create "$login/$Repo" --public --source . --remote origin --description $desc --homepage "https://www.youtube.com/@xerifetech"
} elseif (-not (git remote 2>$null | Select-String origin)) {
    git remote add origin "https://github.com/$login/$Repo.git"
}
git push -u origin main

gh repo edit "$login/$Repo" --add-topic telegram --add-topic windows --add-topic cloud-storage --add-topic virtual-drive --add-topic electron --add-topic rclone --add-topic winfsp --add-topic backup --add-topic pt-br

# 为 Release 准备固定文件名的副本
$tmp = Join-Path $env:TEMP "teledisco-release"
New-Item -ItemType Directory -Force $tmp | Out-Null
$a1 = Join-Path $tmp "Xerife-TeleDisco-Instalador.exe"; $a2 = Join-Path $tmp "Xerife-TeleDisco-Portatil.exe"
Copy-Item $inst $a1 -Force
Copy-Item $port $a2 -Force

$notas = @"
## Xerife TeleDisco $Versao (beta)

> [!WARNING]
> **测试版本：请只用可以丢失的文件测试。** TeleDisco 尚在测试中，可能存在未被发现的问题。**只放入即使丢失也无所谓的文件：** 不要放入家庭照片、个人证件或任何东西的唯一备份。重要文件请在别处也保留一份。

把 Telegram 变成 Windows 上的**无限硬盘**：资源管理器中的磁盘盘符，所有内容保存在你自己账户的私有频道中。

**下载：**
- **Xerife-TeleDisco-Instalador.exe：** 带快捷方式安装，随 Windows 启动，并自动安装 WinFsp。
- **Xerife-TeleDisco-Portatil.exe：** 免安装运行；数据保存在 .exe 旁的 TeleDisco-dados 文件夹。

Windows 10 和 11（64 位）。支持**二维码**或手机号登录，且登录状态会保存。

**亮点：** 资源管理器中无大小限制的磁盘（大文件分片）、收藏消息/群组/频道按类型同步、文件夹变私有频道（手机创建的频道变文件夹）、多台电脑共享同一磁盘、后台预加载图标和缩略图。

**${Versao} 新特性：**
- **直接上传（不占满 C 盘）：** 复制到云盘时文件直接上传到 Telegram，无临时副本或磁盘缓存。复制按真实上传速度进行（可能较慢）。偏好快速复制的用户可选择 **选项 › 使用磁盘缓存**，可设置缓存大小和位置（甚至其他磁盘）。
- **自动清理：** 旧版本会在磁盘留下被遗忘的缓存文件夹（某次测试中超过 40 GB）。现在挂载云盘时会自动清除（有待上传任务的除外）。
- **可选加密：** 在选项中开启后，每个文件在上传到 Telegram 前先在你的电脑上加密（AES-256）。那里只有一个随机名称的乱码文件：任何人都打不开，Telegram 也不行。只有用 TeleDisco、你的账户和你的密码才能打开。默认关闭。
- **同步定时任务：** 每 5 分钟到每天一次，或每天的指定时间。
- **加载缓存，大小可选**（从关闭到 10 GB）。
- **登录保持更稳健：** 配置有备份，即使 Windows 偶尔读取失败也不会丢失登录。
- 修复：缩略图预加载器不再重复处理卡住的文件；读取时替换文件不会破坏读取；记录每次上传的大小和时间。

如果 Windows 提示"已保护你的电脑"，请点击**更多信息 › 仍要运行**（本程序没有购买数字签名）。

Criado por **Xerife Tech** · https://www.youtube.com/@xerifetech
"@
$tag = "v$Versao"
gh release view $tag --repo "$login/$Repo" 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) { gh release upload $tag $a1 $a2 --repo "$login/$Repo" --clobber; $nf = Join-Path $tmp "notas.md"; [IO.File]::WriteAllText($nf, $notas, (New-Object Text.UTF8Encoding $false)); gh release edit $tag --repo "$login/$Repo" --notes-file $nf }
else { $nf = Join-Path $tmp "notas.md"; [IO.File]::WriteAllText($nf, $notas, (New-Object Text.UTF8Encoding $false)); gh release create $tag $a1 $a2 --repo "$login/$Repo" --title "Xerife TeleDisco $Versao (beta)" --notes-file $nf --latest }
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue

"完成：https://github.com/$login/$Repo"
"RELEASE: https://github.com/$login/$Repo/releases/tag/$tag"
"LINK1: https://github.com/$login/$Repo/releases/latest/download/Xerife-TeleDisco-Instalador.exe"
"LINK2: https://github.com/$login/$Repo/releases/latest/download/Xerife-TeleDisco-Portatil.exe"
