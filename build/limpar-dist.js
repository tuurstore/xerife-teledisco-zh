// 从 dist\ 删除旧版本的 .exe/.blockmap —— 只保留 package.json 中的当前版本。
// 在每次 "npm run dist" 之前和之后自动运行（清理正在使用而无法删除的文件）。
const fs = require('fs');
const path = require('path');
const { version } = require('../package.json');
const dist = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(dist)) process.exit(0);
for (const f of fs.readdirSync(dist)) {
  const m = /^Xerife-TeleDisco-(\d+\.\d+\.\d+)-/.exec(f);
  if (!m || m[1] === version) continue;
  try { fs.rmSync(path.join(dist, f), { force: true }); console.log('apagado:', f); }
  catch (e) { console.log('em uso (feche o app e rode de novo):', f); }
}
