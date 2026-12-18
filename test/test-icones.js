'use strict';
// 图标/缩略图：懒读取、.exe 图标区域及 Windows 预加载器。
const assert = require('assert');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { TelegramStorage, regiaoIconesPE } = require('../src/telegram');
const { Miniaturas } = require('../src/miniaturas');

const MB = 1024 * 1024;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tdicones-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXE = path.join(process.env.SystemRoot || 'C:\\Windows', 'regedit.exe');

(async () => {
  // ---------- 读取：打开文件开头不应下载 16 MB ----------
  const tg = new TelegramStorage({ apiId: 1, apiHash: 'a'.repeat(32), session: '' });
  let pedidos = [], simult = 0, maxSimult = 0;
  tg._getChunk = async (part, o) => { pedidos.push(o); simult++; maxSimult = Math.max(maxSimult, simult); await sleep(30); simult--; return Buffer.alloc(MB, 1); };
  const part = { msgId: 1, size: 64 * MB };
  for await (const b of tg.readRange(part, 0, 16 * MB - 1)) { assert.ok(b.length); break; } // Windows 读取开头后即关闭
  await sleep(100);
  assert.ok(pedidos.length <= 2, `缩略图下载了 ${pedidos.length} 个分片（预期 <= 2）`);
  pedidos = []; maxSimult = 0;
  let total = 0;
  for await (const b of tg.readRange(part, 0, 16 * MB - 1)) total += b.length;
  assert.strictEqual(total, 16 * MB);
  assert.strictEqual(maxSimult, 4, '连续读取（复制）加速到 4 个并发');
  console.log('OK：读取开头下载 1-2 个分片；复制时保持 4 个并发');

  // ---------- 真实 .exe 的图标区域 ----------
  const exe = fs.readFileSync(EXE);
  const r = regiaoIconesPE(exe.subarray(0, MB));
  assert.ok(r && r.inicio > 0 && r.inicio + r.tam <= exe.length, '已找到 .exe 的资源段');
  assert.strictEqual(regiaoIconesPE(Buffer.from('não é exe')), null);
  console.log(`OK：regedit.exe 的图标位于 ${r.inicio}..${r.inicio + r.tam}（${exe.length} 字节）`);

  // 大 .exe（图标在末尾）：打开文件夹时同时请求开头和图标片段；之后从磁盘读取
  const ELECTRON = path.join(__dirname, '..', 'node_modules', 'electron', 'dist', 'electron.exe');
  const fd = fs.openSync(ELECTRON, 'r');
  const tamGrande = fs.fstatSync(fd).size;
  const lerArq = (o, n) => { const b = Buffer.alloc(Math.min(n, tamGrande - o)); fs.readSync(fd, b, 0, b.length, o); return b; };
  const grande = { subarray: (s, e) => lerArq(s, e - s) };
  const pe = regiaoIconesPE(lerArq(0, MB));
  assert.ok(pe.inicio > 100 * MB, 'electron.exe 的图标位于末尾');
  const dir = path.join(tmp, 'previas');
  const falso = () => {
    const t = new TelegramStorage({ apiId: 1, apiHash: 'a'.repeat(32), session: '', cacheDir: dir });
    t._aquecerMensagens = async () => {};
    t._getChunk = async (pt, o) => { baixados.push(o); return lerArq(o, MB); };
    return t;
  };
  let baixados = [];
  const pexe = { msgId: 7, size: tamGrande, chat: { type: 'self' } };
  const t1 = falso();
  t1.preaquecer([{ path: '/Programas/app.exe', parts: [pexe] }]);
  for (let i = 0; i < 100 && (t1._trabalhando || t1._filaPrev.length); i++) await sleep(20);
  await sleep(100);
  const esperado = [0];
  for (let o = Math.floor(pe.inicio / MB) * MB; o < pe.inicio + pe.tam; o += MB) if (o > 0) esperado.push(o);
  assert.deepStrictEqual([...new Set(baixados)].sort((a, b) => a - b), esperado);
  const t2 = falso(); baixados = [];
  const ler = async (s, e) => { const out = []; for await (const b of t2.readRange(pexe, s, e)) out.push(b); return Buffer.concat(out); };
  assert.ok((await ler(0, 4095)).equals(grande.subarray(0, 4096)));
  assert.ok((await ler(pe.inicio, pe.inicio + 999)).equals(grande.subarray(pe.inicio, pe.inicio + 1000)));
  assert.deepStrictEqual(baixados, [], '文件头和图标来自磁盘缓存');
  console.log('OK：.exe —— 开头和图标片段已预加载并保存');

  // ---------- Windows 预加载器（thumbcache/iconcache） ----------
  const pasta = path.join(tmp, 'unidade');
  fs.mkdirSync(pasta);
  const foto = path.join(process.env.SystemRoot, 'Web', 'Wallpaper', 'Windows', 'img0.jpg');
  const arqs = [];
  if (fs.existsSync(foto)) { fs.copyFileSync(foto, path.join(pasta, 'foto.jpg')); arqs.push('foto.jpg'); }
  fs.copyFileSync(EXE, path.join(pasta, 'programa.exe')); arqs.push('programa.exe');
  fs.writeFileSync(path.join(pasta, 'nota.txt'), 'x'); // 不需要缩略图
  const raiz = pasta.slice(2).replace(/\\/g, '/'); // sem "C:"
  const nodes = new Map();
  for (const a of [...arqs, 'nota.txt']) nodes.set(a, { type: 'file', path: `${raiz}/${a}`, size: 10, mtime: 1 });
  const m = new Miniaturas({ dir: tmp, index: { nodes }, letra: () => pasta[0] });
  m.iniciar(0);
  for (let i = 0; i < 900 && (m.info().feitos < arqs.length); i++) await sleep(100);
  const inf = m.info();
  m.parar();
  assert.strictEqual(inf.total, arqs.length, '只有带图标/缩略图的文件才纳入');
  assert.strictEqual(inf.feitos, arqs.length, '已生成图标/缩略图');
  const m2 = new Miniaturas({ dir: tmp, index: { nodes }, letra: () => pasta[0] });
  assert.strictEqual(m2._candidatos().length, 0, '重启后不重复生成');
  console.log(`OK：预加载器通过 Windows 生成了 ${inf.feitos} 个图标/缩略图`);

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('TUDO OK');
  process.exit(0);
})().catch((e) => { console.error('FALHOU:', e); process.exit(1); });
