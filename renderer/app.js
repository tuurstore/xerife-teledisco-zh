// Xerife TeleDisco 界面（无 Node：仅通过 preload 的 window.api）
const $ = (id) => document.getElementById(id);
const api = window.api;
let estado = null;
let telaAtual = 'unidade';
let aba = 'qr';
let qrPedido = false;

const fmt = (b) => {
  if (!b) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.min(Math.floor(Math.log(b) / Math.log(1024)), u.length - 1);
  return (b / 1024 ** i).toFixed(i ? 1 : 0).replace('.', ',') + ' ' + u[i];
};

function toast(msg, erro) {
  const t = $('toast');
  t.textContent = msg; t.className = 'toast' + (erro ? ' erro' : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add('oculto'), erro ? 7000 : 3500);
}

async function chamar(botao, fn, ...args) {
  if (botao) botao.disabled = true;
  const erroEl = botao && botao.closest('.cartao') ? botao.closest('.cartao').querySelector('.erro-inline') : null;
  if (erroEl) erroEl.classList.add('oculto');
  try {
    const r = await api[fn](...args);
    if (!r.ok) { toast(r.error, true); if (erroEl) { erroEl.textContent = r.error; erroEl.classList.remove('oculto'); } return null; }
    return r.data === undefined ? true : r.data;
  } finally { if (botao) botao.disabled = false; }
}

function mostrar(id) {
  for (const s of document.querySelectorAll('.tela')) s.classList.toggle('oculto', s.id !== id);
}

function render(s) {
  estado = s;
  const logado = s.status === 'conectado' || s.status === 'montado';
  document.querySelector('nav').classList.toggle('oculto', !logado);
  $('usuario').innerHTML = s.user ? `已登录<br><b></b>` : '';
  if (s.user) $('usuario').querySelector('b').textContent = s.user.name || s.user.phone;

  $('semChave').classList.toggle('oculto', !!s.hasApi);
  if (!logado) {
    mostrar('telaLogin');
    const reconectando = s.status === 'reconectando';
    $('passoReconectando').classList.toggle('oculto', !reconectando);
    $('dicaReconectando').textContent = s.semRede ? '没有网络，或 Telegram 没有响应。正在自动重试...（登录信息仍然保留）' : '正在使用已保存的登录信息，无需再次扫码。';
    const inicio = s.status === 'desconectado' || s.status === 'aguardando-qr';
    $('abas').classList.toggle('oculto', !inicio);
    $('passoQr').classList.toggle('oculto', !(inicio && aba === 'qr'));
    $('passoTel').classList.toggle('oculto', !(inicio && aba === 'tel'));
    $('passoCod').classList.toggle('oculto', s.status !== 'aguardando-codigo');
    $('passoSenha').classList.toggle('oculto', s.status !== 'aguardando-senha');
    document.querySelectorAll('.aba').forEach((x) => x.classList.toggle('ativo', x.dataset.aba === aba));
    if (s.qr) { $('qrImg').src = s.qr.dataUrl; $('qrCarregando').classList.add('oculto'); }
    else { $('qrImg').removeAttribute('src'); $('qrCarregando').classList.remove('oculto'); }
    // 二维码自动生成，无需点击任何按钮
    if (s.hasApi && aba === 'qr' && s.status === 'desconectado' && !qrPedido) { qrPedido = true; api.qrIniciar(); }
    if (s.status === 'aguardando-qr') qrPedido = true;
  } else {
    qrPedido = false;
    mostrar({ unidade: 'telaUnidade', sync: 'telaSync', opcoes: 'telaOpcoes', registro: 'telaRegistro' }[telaAtual]);
    renderSync(s.sync);
  }

  // painel da unidade
  const m = s.mounted;
  $('disco').classList.toggle('montado', !!m);
  $('discoTitulo').textContent = m ? `TeleDisco (${m.letter}:)` : 'TeleDisco';
  $('discoSub').textContent = m ? '已挂载 — 像普通硬盘一样在文件资源管理器中打开' : (logado ? '可以挂载' : '未连接');
  $('discoUso').textContent = `${fmt(s.stats.bytes)} 已用 · 空间无限`;
  $('btMontar').classList.toggle('oculto', !!m);
  $('btAbrir').classList.toggle('oculto', !m);
  $('btDesmontar').classList.toggle('oculto', !m);
  $('letra').disabled = !!m;
  const sel = $('letra');
  const letras = [...new Set([...(m ? [m.letter] : []), ...s.freeLetters])].sort();
  const atual = m ? m.letter : (sel.value || s.letter);
  if (sel.dataset.l !== letras.join()) {
    sel.innerHTML = letras.map((L) => `<option value="${L}">${L}:</option>`).join('');
    sel.dataset.l = letras.join();
  }
  sel.value = letras.includes(atual) ? atual : (letras.includes(s.letter) ? s.letter : letras[letras.length - 1] || '');
  $('nArq').textContent = s.stats.files.toLocaleString('zh-CN');
  $('nPastas').textContent = s.stats.dirs.toLocaleString('zh-CN');
  $('nUso').textContent = fmt(s.stats.bytes);
  $('nModo').textContent = m ? (m.mode === 'rclone' ? '完整' : '原生') : '—';
  $('avisoWinfsp').classList.toggle('oculto', s.winfsp);
  if (s.channel) $('nomeCanal').textContent = s.channel.title;
  const mi = s.miniaturas;
  $('infoMiniaturas').textContent = !mi || !mi.ligado ? '已关闭。' : !s.mounted ? '挂载云盘后开始。'
    : mi.total ? `${mi.feitos.toLocaleString('zh-CN')} / ${mi.total.toLocaleString('zh-CN')} 已就绪${mi.rodando ? ' — 正在准备...' : mi.feitos >= mi.total ? ' ✓' : ''}` : (mi.ativo ? '正在开始...' : '');
  $('infoPrevias').textContent = s.previas ? `使用中：${fmt(s.previas.bytes)} / ${fmt(s.previas.limite)}（${s.previas.arquivos.toLocaleString('zh-CN')} 个预览）` : (s.cachePreviasMB === 0 ? '已关闭：不在磁盘保存任何内容。' : '');
  $('infoPastaCache').textContent = s.pastaCache || '';
  renderCifra(s.cifra);

  const at = $('atividade');
  if (!s.activity.length) at.innerHTML = '<p class="vazio">当前没有传输任务。</p>';
  else {
    at.innerHTML = '';
    for (const a of s.activity) {
      const pct = a.total ? Math.min(100, (a.done / a.total) * 100) : 0;
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = `<span class="tipo"></span><span class="nome"></span><span></span><div class="barra"><i style="width:${pct.toFixed(1)}%"></i></div>`;
      el.children[0].textContent = a.type;
      el.children[1].textContent = a.name;
      el.children[2].textContent = a.total ? `${fmt(a.done)} / ${fmt(a.total)}` : fmt(a.done);
      at.appendChild(el);
    }
  }
  const log = $('log');
  const fim = log.scrollTop + log.clientHeight >= log.scrollHeight - 10;
  log.textContent = s.log.join('\n');
  if (fim) log.scrollTop = log.scrollHeight;
}

// ---------- 事件 ----------
document.querySelectorAll('.nav').forEach((b) => b.addEventListener('click', async () => {
  document.querySelectorAll('.nav').forEach((x) => x.classList.toggle('ativo', x === b));
  telaAtual = b.dataset.tela;
  if (telaAtual === 'opcoes') carregarOpcoes();
  if (telaAtual === 'sync' && !conversas) carregarConversas();
  if (estado) render(estado);
}));

$('lnkYt').onclick = (e) => { e.preventDefault(); api.abrirLink('yt'); };
$('lnkTg').onclick = (e) => { e.preventDefault(); api.abrirLink('tg'); };
function normalizaTelefone(p) {
  let s = String(p || '').trim();
  const temMais = s.startsWith('+') || s.startsWith('00');
  let d = s.replace(/[^0-9]/g, '');
  if (s.startsWith('00')) d = d.slice(2);
  if (!temMais) { d = d.replace(/^0+/, ''); if (d.length === 10 || d.length === 11) d = '55' + d; }
  // 巴西：去掉区号前的 0（+55 0 92 ...），并校验格式
  if (d.startsWith('55')) {
    d = '55' + d.slice(2).replace(/^0+/, '');
    const resto = d.slice(2);
    if (resto.length !== 10 && resto.length !== 11) return null;
  }
  if (d.length < 8) return null;
  return '+' + d;
}

const previa = () => { const v = $('tel').value.trim(); const n = normalizaTelefone(v); $('telPrevia').textContent = v ? (n ? '验证码将发送到：' + n : '号码不完整：请输入区号和号码。') : ''; };
$('tel').addEventListener('input', previa);
document.querySelectorAll('.aba').forEach((b) => b.addEventListener('click', () => {
  aba = b.dataset.aba;
  document.querySelectorAll('.aba').forEach((x) => x.classList.toggle('ativo', x === b));
  if (aba === 'tel') { api.qrCancelar(); setTimeout(() => $('tel').focus(), 50); }
  else qrPedido = false; // 返回重新生成二维码
  if (estado) render(estado);
}));
api.aoErro((m) => { toast(m, true); qrPedido = aba === 'qr'; setTimeout(() => { qrPedido = false; if (estado) render(estado); }, 5000); });
$('btCodigo').onclick = async () => {
  const r = await chamar($('btCodigo'), 'enviarCodigo', $('tel').value);
  if (r) { $('dicaCod').textContent = r.viaApp ? '验证码已发送到 Telegram 应用（"Telegram" 对话）。' : '验证码已通过短信发送。'; setTimeout(() => $('cod').focus(), 50); }
};
$('btVoltarTel').onclick = () => { aba = 'tel'; render({ ...estado, status: 'desconectado' }); };
$('btEntrar').onclick = async () => {
  const r = await chamar($('btEntrar'), 'entrar', $('cod').value);
  if (r && !r.needPassword) toast('登录成功！正在挂载云盘...');
  if (r && r.needPassword) setTimeout(() => $('senha').focus(), 50);
};
$('btSenha').onclick = async () => {
  const r = await chamar($('btSenha'), 'senha', $('senha').value);
  $('senha').value = '';
  if (r) toast('登录成功！正在挂载云盘...');
};
for (const [inp, bt] of [['tel', 'btCodigo'], ['cod', 'btEntrar'], ['senha', 'btSenha']]) {
  $(inp).addEventListener('keydown', (e) => { if (e.key === 'Enter') $(bt).click(); });
}

$('btMontar').onclick = async () => {
  toast('正在挂载云盘...');
  if (await chamar($('btMontar'), 'montar', $('letra').value)) toast('云盘已挂载！请打开文件资源管理器。');
};
$('btAbrir').onclick = () => api.abrirUnidade();
$('btOutraConta').onclick = () => { qrPedido = false; api.pararReconexao(); };
$('btWinfsp').onclick = async () => { toast('正在安装 WinFsp... 请确认 Windows 的权限提示。'); if (await chamar($('btWinfsp'), 'instalarWinfsp')) toast('WinFsp 已安装！云盘现在可以存放任意大小的文件了。'); };
$('btDesmontar').onclick = () => chamar($('btDesmontar'), 'desmontar');
$('letra').addEventListener('focus', () => api.letras());

let pastaCacheEscolhida; // undefined = 未更改；'' = 默认
const modoEscolhido = () => (document.querySelector('input[name=modoEnvio]:checked') || {}).value || 'direto';
const atualizaModo = () => $('lblCache').classList.toggle('oculto', modoEscolhido() !== 'cache');
document.querySelectorAll('input[name=modoEnvio]').forEach((r) => r.addEventListener('change', atualizaModo));
async function carregarOpcoes() {
  const o = await chamar(null, 'opcoes');
  if (!o) return;
  $('optAutoMount').checked = o.autoMount;
  $('optAutoStart').checked = o.autoStart;
  $('optCache').value = o.cacheSizeGB;
  $('optMiniaturas').checked = o.miniaturas;
  document.querySelectorAll('input[name=modoEnvio]').forEach((r) => { r.checked = r.value === o.modoEnvio; });
  const sel = $('optPrevias');
  if (![...sel.options].some((x) => Number(x.value) === o.cachePreviasMB)) sel.add(new Option(`${o.cachePreviasMB} MB`, String(o.cachePreviasMB)));
  sel.value = String(o.cachePreviasMB);
  pastaCacheEscolhida = undefined;
  $('infoPastaCache').textContent = o.pastaCache;
  atualizaModo();
}
$('btPastaCache').onclick = async () => {
  const p = await chamar($('btPastaCache'), 'escolherPastaCache');
  if (p) { pastaCacheEscolhida = p; $('infoPastaCache').textContent = p + '  （点击“保存”生效）'; }
};
$('btPastaPadrao').onclick = () => { pastaCacheEscolhida = ''; $('infoPastaCache').textContent = '默认文件夹（点击“保存”生效）'; };
$('btSalvarOpc').onclick = async () => {
  const o = { autoMount: $('optAutoMount').checked, autoStart: $('optAutoStart').checked, cacheSizeGB: Number($('optCache').value), miniaturas: $('optMiniaturas').checked, modoEnvio: modoEscolhido(), cachePreviasMB: Number($('optPrevias').value) };
  if (pastaCacheEscolhida !== undefined) o.pastaCache = pastaCacheEscolhida;
  const r = await chamar($('btSalvarOpc'), 'salvarOpcoes', o);
  if (!r) return;
  pastaCacheEscolhida = undefined;
  toast(r.remontar === 'feito' ? '选项已保存。云盘已用新模式重新挂载。' : r.remontar === 'depois' ? '选项已保存。新模式将在当前上传完成、云盘重新挂载后生效。' : '选项已保存。');
  carregarOpcoes();
};

// ---------- 可选加密 ----------
function renderCifra(c) {
  if (!c) return;
  $('cifraNova').classList.toggle('oculto', c.existe);
  $('cifraDesbloq').classList.toggle('oculto', !c.precisaSenha);
  $('cifraAtiva').classList.toggle('oculto', !(c.existe && c.desbloqueada));
  if (document.activeElement !== $('optCifrar')) $('optCifrar').checked = c.ligado;
  $('cifraStatus').textContent = !c.existe ? '已关闭。'
    : c.precisaSenha ? '此账户有加密文件。请输入密码以在本机打开。'
    : c.ligado ? '🔒 已开启：之后上传的文件将被加密。' : '之后的上传已关闭加密（已加密的文件仍可打开）。';
}
const limpaSenhas = () => ['cifraSenha1', 'cifraSenha2', 'cifraSenhaDesbloq', 'cifraAtual', 'cifraNova1', 'cifraNova2'].forEach((id) => { $(id).value = ''; });
$('btCifraLigar').onclick = async () => {
  if ($('cifraSenha1').value.length < 6) return toast('密码至少需要 6 个字符。', true);
  if ($('cifraSenha1').value !== $('cifraSenha2').value) return toast('两次输入的密码不一致。', true);
  if (!confirm('请把这个密码记在安全的地方。如果忘记，任何人都无法打开加密文件。确定开启加密吗？')) return;
  if (await chamar($('btCifraLigar'), 'cifraLigar', $('cifraSenha1').value)) { limpaSenhas(); toast('加密已开启。'); }
};
$('btCifraDesbloq').onclick = async () => {
  if (await chamar($('btCifraDesbloq'), 'cifraDesbloquear', $('cifraSenhaDesbloq').value)) { limpaSenhas(); toast('密码正确：加密文件现在可以在这里打开了。'); }
};
$('optCifrar').onchange = async () => {
  const r = await chamar(null, $('optCifrar').checked ? 'cifraLigar' : 'cifraDesligar', '');
  if (r) toast($('optCifrar').checked ? '之后上传的文件将被加密。' : '之后的上传已关闭加密。');
};
$('btCifraTrocar').onclick = async () => {
  if ($('cifraNova1').value !== $('cifraNova2').value) return toast('两次输入的新密码不一致。', true);
  if (await chamar($('btCifraTrocar'), 'cifraTrocar', $('cifraAtual').value, $('cifraNova1').value)) { limpaSenhas(); toast('密码已修改。'); }
};
$('btBackup').onclick = async () => { if (await chamar($('btBackup'), 'backup')) toast('索引已保存到频道。'); };
$('btDados').onclick = () => api.abrirDados();
$('btLimparPrevias').onclick = async () => { if (await chamar($('btLimparPrevias'), 'limparPrevias')) toast('加载缓存已清理。'); };
$('btSair').onclick = async () => {
  if (!confirm('退出登录？云盘将被卸载。文件仍保留在 Telegram 频道中。')) return;
  await chamar($('btSair'), 'sair');
};

// ---------- 同步 ----------
let conversas = null;
const quando = (t) => (t ? new Date(t).toLocaleString('zh-CN', { dateStyle: 'short', timeStyle: 'short' }) : '');
function renderSync(sy) {
  if (!sy) return;
  const st = $('syncStatus');
  if (sy.rodando) {
    const p = sy.progresso;
    st.textContent = p ? `正在同步 "${p.conversa}"... 已检查 ${p.vistos} 条，新增 ${p.novos} 条` : '正在同步...';
  } else if (sy.ultimo) st.textContent = `上次同步：${quando(sy.ultimo)} · 已勾选 ${sy.marcadas} 个对话`;
  else st.textContent = sy.marcadas ? `已勾选 ${sy.marcadas} 个对话。点击“立即同步”。` : '尚未同步。请在下方勾选对话，然后点击“立即同步”。';
  $('syncBarra').classList.toggle('oculto', !sy.rodando);
  $('btSincronizar').disabled = !!sy.rodando;
  if (document.activeElement !== $('optSyncAuto')) $('optSyncAuto').checked = sy.auto;
  if (!agendaMexida) {
    $('syncModo').value = sy.modo;
    const si = $('syncIntervalo');
    if (![...si.options].some((x) => Number(x.value) === sy.intervaloMin)) si.add(new Option(`${sy.intervaloMin} 分钟`, String(sy.intervaloMin)));
    si.value = String(sy.intervaloMin);
    $('syncHorario').value = sy.horario;
    atualizaAgenda();
  }
  $('syncProxima').textContent = !sy.auto ? '自动同步已关闭。' : !sy.marcadas ? '请至少勾选一个对话，自动同步才能工作。' : sy.proxima ? `下次同步：${quando(Math.max(sy.proxima, Date.now()))}` : '';
  desenharPastas(sy.pastas || []);
}
let pastasAssin = '';
function desenharPastas(lista) {
  const assin = JSON.stringify(lista);
  if (assin === pastasAssin) return;
  pastasAssin = assin;
  const el = $('listaPastas');
  if (!lista.length) { el.innerHTML = '<p class="vazio">还没有文件夹。请在云盘中创建一个文件夹，或在 Telegram 中创建一个私有频道。</p>'; return; }
  el.innerHTML = '';
  for (const p of lista) {
    const row = document.createElement('div');
    row.className = 'conv';
    row.innerHTML = '<span class="t"></span><span class="tag"></span>';
    row.querySelector('.t').textContent = p.path.slice(1) + (p.title && p.title !== p.path.slice(1) ? `  （频道“${p.title}”）` : '');
    row.querySelector('.tag').textContent = p.apagado ? '频道已在 Telegram 中删除' : p.off ? '不在云盘中' : `${p.arquivos} 个文件 · 已同步`;
    if (p.off && !p.apagado) {
      const b = document.createElement('button');
      b.className = 'sec'; b.textContent = '恢复';
      b.onclick = async () => { if (await chamar(b, 'reativarPasta', p.chave)) toast('文件夹已恢复到云盘。文件会陆续显示。'); };
      row.appendChild(b);
    }
    el.appendChild(row);
  }
}
const rotulo = { salvas: '收藏的消息', canal: '频道', grupo: '群组' };
function desenharConversas() {
  const lista = $('listaConv');
  const f = $('filtroConv').value.trim().toLowerCase();
  lista.innerHTML = '';
  const mostrar = conversas.filter((c) => !f || c.title.toLowerCase().includes(f));
  if (!mostrar.length) { lista.innerHTML = '<p class="vazio">没有找到对话。</p>'; return; }
  for (const c of mostrar) {
    const el = document.createElement('label');
    el.className = 'conv';
    el.innerHTML = '<input type="checkbox"><span class="t"></span><span class="tag"></span>';
    el.querySelector('input').checked = c.on;
    el.querySelector('input').onchange = (e) => { c.on = e.target.checked; };
    el.querySelector('.t').textContent = c.title;
    el.querySelector('.tag').textContent = [rotulo[c.kind], c.kind !== 'salvas' && c.criador ? '我的' : '', c.jaSincronizada ? '已同步' : ''].filter(Boolean).join(' · ');
    lista.appendChild(el);
  }
}
async function carregarConversas() {
  $('listaConv').innerHTML = '<p class="vazio">正在加载你的对话...</p>';
  const r = await chamar(null, 'conversas');
  if (!r) { $('listaConv').innerHTML = '<p class="vazio">加载对话失败。</p>'; return; }
  conversas = r;
  desenharConversas();
}
const escolha = () => (conversas || []).map(({ key, title, kind, ref, on }) => ({ key, title, kind, ref, on }));
$('filtroConv').addEventListener('input', () => conversas && desenharConversas());
$('btMarcarMeus').onclick = () => { if (!conversas) return; conversas.forEach((c) => { c.on = c.kind === 'salvas' || c.criador; }); desenharConversas(); };
$('btDesmarcar').onclick = () => { if (!conversas) return; conversas.forEach((c) => { c.on = false; }); desenharConversas(); };
$('btSalvarConv').onclick = async () => { if (conversas && await chamar($('btSalvarConv'), 'salvarSync', { conversas: escolha() })) toast('选择已保存。'); };
$('optSyncAuto').onchange = () => chamar(null, 'salvarSync', { conversas: [], auto: $('optSyncAuto').checked });
let agendaMexida = false;
function atualizaAgenda() {
  $('lblIntervalo').classList.toggle('oculto', $('syncModo').value !== 'intervalo');
  $('lblHorario').classList.toggle('oculto', $('syncModo').value !== 'horario');
}
for (const id of ['syncModo', 'syncIntervalo', 'syncHorario']) $(id).addEventListener('input', () => { agendaMexida = true; atualizaAgenda(); });
$('btSalvarAgenda').onclick = async () => {
  const r = await chamar($('btSalvarAgenda'), 'salvarSync', { conversas: [], auto: $('optSyncAuto').checked, modo: $('syncModo').value, intervaloMin: Number($('syncIntervalo').value), horario: $('syncHorario').value });
  if (r) { agendaMexida = false; toast($('syncModo').value === 'horario' ? `定时任务已保存：每天 ${$('syncHorario').value}。` : '定时任务已保存。'); }
};
$('btSincronizar').onclick = async () => {
  if (conversas && !(await chamar($('btSincronizar'), 'salvarSync', { conversas: escolha() }))) return;
  if (conversas && !conversas.some((c) => c.on)) return toast('请至少勾选一个对话。', true);
  if (await chamar($('btSincronizar'), 'sincronizar')) toast('正在同步... 文件会陆续出现在云盘的 Telegram 文件夹中。');
};
$('btBuscar').onclick = async () => {
  const r = await chamar($('btBuscar'), 'buscarMudancas');
  if (r !== null) toast(r === true ? '已应用其他电脑上的改动。' : '已经是最新状态。');
};

api.aoMudarEstado(render);
chamar(null, 'estado').then((s) => s && render(s));
