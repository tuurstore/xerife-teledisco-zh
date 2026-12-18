'use strict';
// 文件可选加密（选项 > 加密）。
// - 每个文件在离开本机前用 AES-256-CTR 加密（Telegram 只收到乱码字节）。
//   CTR 模式可读取文件任意片段（视频拖进度、缩略图），无需下载整个文件。
// - 主密钥是随机的。索引（保存在频道中）里只存用它经用户密码"封装"后的结果
//   （scrypt + AES-256-GCM）：没有密码谁都打不开。改密码只需重新封装密钥。
// - 本机主密钥由 Windows 加密保存（DPAPI），无需每次都输入密码。
const crypto = require('crypto');

const SCRYPT = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derivar(senha, sal) {
  return crypto.scryptSync(String(senha).normalize('NFC'), sal, 32, SCRYPT);
}

/** 密钥短指纹（不泄露密钥本身）：用于判断保存的密钥是否属于此账户。 */
const idChave = (k) => crypto.createHash('sha256').update(Buffer.concat([Buffer.from('teledisco-id'), k])).digest('hex').slice(0, 16);

/** 创建主密钥及写入索引的数据包。 */
function criarCofre(senha) {
  const chave = crypto.randomBytes(32);
  return { chave, cofre: embrulhar(chave, senha) };
}

function embrulhar(chave, senha) {
  if (!senha || String(senha).length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
  const sal = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', derivar(senha, sal), iv);
  const emb = Buffer.concat([c.update(chave), c.final()]);
  return { v: 1, id: idChave(chave), sal: sal.toString('base64'), iv: iv.toString('base64'), chave: emb.toString('base64'), tag: c.getAuthTag().toString('base64'), at: Date.now() };
}

/** Abre o cofre com a senha. Senha errada = erro. */
function abrirCofre(cofre, senha) {
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', derivar(senha, Buffer.from(cofre.sal, 'base64')), Buffer.from(cofre.iv, 'base64'));
    d.setAuthTag(Buffer.from(cofre.tag, 'base64'));
    return Buffer.concat([d.update(Buffer.from(cofre.chave, 'base64')), d.final()]);
  } catch { throw Object.assign(new Error('Senha de criptografia incorreta.'), { code: 'SENHA' }); }
}

/** 字节 'offset' 处的 CTR 计数器（是否为 16 的倍数均可）。 */
function contador(iv, offset) {
  const n = (BigInt('0x' + iv.toString('hex')) + BigInt(Math.floor(offset / 16))) % (1n << 128n);
  return Buffer.from(n.toString(16).padStart(32, '0'), 'hex');
}

/** 加密/解密（CTR 下是同一操作）从文件 'offset' 字节开始的片段。 */
function aplicarCTR(chave, ivB64, offset, buf) {
  const iv = Buffer.from(ivB64, 'base64');
  const d = crypto.createDecipheriv('aes-256-ctr', chave, contador(iv, offset));
  const pular = offset % 16;
  if (pular) d.update(Buffer.alloc(pular));
  return d.update(buf);
}

/** Cifrador em fluxo para um envio novo. */
function novoCifrador(chave) {
  const iv = crypto.randomBytes(16);
  const c = crypto.createCipheriv('aes-256-ctr', chave, iv);
  return { iv: iv.toString('base64'), cifrar: (b) => c.update(b) };
}

module.exports = { idChave, criarCofre, embrulhar, abrirCofre, aplicarCTR, novoCifrador };
