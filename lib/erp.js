// Importar produtos do ERP (Lovable) para a loja. Só lê o ERP; nunca escreve nele.
// Na Vercel: ERP_URL (endereço da função catalogo-loja) e ERP_API_KEY (o valor da LOJA_API_KEY do Lovable).
import { CFG } from './comum.js';
import { listarProdutos, lerProduto, salvarProduto, lerConfig } from './banco.js';
import { limparProduto } from './produto.js';
import { guardarImagem } from './imagens.js';
import { semAcento, jaExiste } from './go.js';
import { cores } from './cores.js';
import { categoriaPara, generoDe, erpCategoria, garanteCats, categoriaPeloNome } from './categorias.js';

const URL_PADRAO = 'https://c--0b49be43-9473-4b74-b127-8416ea4fc9c0-prod.lovable.cloud/functions/v1/catalogo-loja';
const erpUrl = () => (process.env.ERP_URL || URL_PADRAO).trim();
const chave = () => (process.env.ERP_API_KEY || process.env.LOJA_API_KEY || '').trim();
const err = (m, status = 400) => Object.assign(new Error(m), { status });
const txt = (v, n) => String(v ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const num = v => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0; };
const seguro = u => { try { const x = new URL(String(u)); return x.protocol === 'https:' && !/^(localhost|[\d.]+)$/.test(x.hostname) ? x.toString() : null; } catch { return null; } };

// campos que o ERP pode mandar com nomes diferentes
const pick = (o, ks) => { for (const k of ks) { const v = o?.[k]; if (v !== undefined && v !== null && String(v).trim() !== '') return v; } return undefined; };
const descr = e => { const h = pick(e, ['descricao', 'descricao_completa', 'descricao_longa', 'descricao_html', 'description']); return String(h ?? '').replace(/<\s*(br|\/p|\/li|\/h\d)\s*\/?>/gi, '. ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/(\.\s*){2,}/g, '. ').replace(/\s+/g, ' ').trim().replace(/^\.\s*/, ''); };
const custoDe = (o, e) => num(pick(o, ['custo', 'preco_custo', 'valor_custo', 'custo_unitario']) ?? pick(e, ['custo', 'preco_custo', 'valor_custo', 'custo_unitario']));
// peso em gramas: peso_g / peso_gramas; peso_kg (kg); "peso" sozinho: até 30 = kg, acima = gramas
const pesoDe = e => { let g = num(pick(e, ['peso_g', 'peso_gramas', 'peso_bruto_g', 'peso_liquido_g'])); if (!g) { const kg = num(pick(e, ['peso_kg', 'peso_bruto_kg', 'peso_liquido_kg'])); if (kg) g = kg * 1000; } if (!g) { const p = num(pick(e, ['peso', 'peso_bruto', 'peso_liquido'])); if (p) g = p <= 30 ? p * 1000 : p; } return Math.round(Math.min(100000, Math.max(0, g))); };
// medidas em cm (altura, largura, comprimento), soltas ou dentro de "dimensoes"/"medidas"
const medidasDe = e => { const o = (typeof e.dimensoes === 'object' && e.dimensoes) || (typeof e.medidas === 'object' && e.medidas) || e; const cm = ks => { const v = num(pick(o, ks.map(k => k + '_cm').concat(ks))); return Math.min(500, Math.max(0, Math.round(v * 10) / 10)); };
  const m = [cm(['altura']), cm(['largura']), cm(['comprimento', 'profundidade'])]; return m.some(Boolean) ? m : null; };

// produtos de teste (modo MOCK, para testar sem o ERP)
const MOCK = [
  { id: 'erp-1', sku: 'BT-GL-01', nome: 'Gloss Labial Teste ERP', marca: 'Bruna Tavares', categoria: 'Lábios', descricao: 'Gloss de teste vindo do ERP. Brilho intenso.', preco: 89.9, preco_promocional: null, custo: 45, estoque: 5, ativo: true, imagens: [], video: null, variantes: [{ id: 'v1', nome: 'Rosa perolado', cor_hex: '#E9A3AE', preco: 89.9, estoque: 3, imagem: null }, { id: 'v2', nome: 'Azul perolado', preco: 89.9, estoque: 0, imagem: null }], atualizado_em: '2026-12-19T12:00:00Z' },
  { id: 'erp-2', sku: 'X-02', nome: 'Pó Translúcido Teste ERP', marca: 'Vizzela', categoria: 'Rosto', descricao: '<p>Pó de teste.</p><p>Acabamento matte.</p>', peso_g: 35, dimensoes: { altura: 2.5, largura: 8, comprimento: 8 }, preco: 49.9, preco_promocional: 39.9, custo: 20, estoque: 0, ativo: true, imagens: [], video: null, variantes: [], atualizado_em: '2026-12-19T12:00:00Z' },
  { id: 'erp-3', sku: 'X-03', nome: 'Shampoo Hidratação Teste ERP', marca: 'Lola', categoria: 'Cabelo', subcategoria: 'Shampoo', preco: 39.9, custo: 15, estoque: 4, vendidos_90d: 57, ativo: true, imagens: [], variantes: [] },
  { id: 'erp-4', sku: 'X-04', nome: 'Asad Teste ERP 100ml', marca: 'Lattafa', categoria: 'Perfumaria', subcategoria: 'Masculino', preco: 299, custo: 150, estoque: 2, ativo: true, imagens: [], variantes: [] },
  { id: 'erp-5', sku: 'X-05', nome: 'Kit Presilhas Douradas Teste ERP', marca: 'Le Santinne', categoria: 'Outros', preco: 19.9, custo: 5, estoque: 9, vendidos_90d: 12, ativo: true, imagens: [], variantes: [] },
];

async function pagina(n, extra = '') {
  if (CFG.mock && !chave()) return { pagina: 1, total_paginas: 1, total: MOCK.length, produtos: MOCK };
  if (!chave()) throw err('Falta a chave do ERP. Na Vercel, em Settings → Environment Variables, crie ERP_API_KEY com o valor da LOJA_API_KEY do Lovable e faça um novo deploy.', 503);
  const u = new URL(erpUrl());
  u.searchParams.set('pagina', String(n)); u.searchParams.set('por_pagina', '100');
  if (extra) u.searchParams.set('id', extra);
  // o ERP limita pedidos por minuto (429): espera e tenta de novo, até 4 vezes
  let r;
  for (let t = 0; t < 5; t++) {
    r = await fetch(u, { headers: { 'x-api-key': chave(), Accept: 'application/json' } });
    if (r.status !== 429 || t === 4) break;
    const ra = Number(r.headers.get('retry-after')); await new Promise(ok => setTimeout(ok, Math.min(15000, (ra > 0 ? ra * 1000 : 1500 * 2 ** t))));
  }
  if (r.status === 429) throw err('O ERP pediu para esperar (limite de pedidos por minuto). Aguarde 1 minuto e tente de novo: o que já foi importado fica.', 429);
  if (r.status === 401) throw err('O ERP recusou a chave (401). Confira se ERP_API_KEY na Vercel é igual à LOJA_API_KEY do Lovable.', 502);
  if (!r.ok) throw err(`O ERP respondeu ${r.status}. Tente de novo em instantes.`, 502);
  const j = await r.json().catch(() => null);
  if (!j || !Array.isArray(j.produtos)) throw err('O ERP respondeu num formato diferente do combinado (falta "produtos").', 502);
  return j;
}

// guarda o catálogo do ERP por 10 minutos: importar vários seguidos não baixa tudo de novo a cada produto
let CACHE = null;
export async function erpTodos({ novo = false } = {}) {
  if (!novo && CACHE && Date.now() - CACHE.em < 10 * 60 * 1000) return CACHE.L;
  const p1 = await pagina(1), L = [...p1.produtos], tp = Math.min(30, Number(p1.total_paginas) || 1);
  for (let n = 2; n <= tp; n++) { await new Promise(ok => setTimeout(ok, 250)); L.push(...(await pagina(n)).produtos); }
  CACHE = { em: Date.now(), L };
  return L;
}

// categorias do ERP, da mais específica para a mais geral (aceita subcategoria, categoria e um caminho "A > B > C")
const nomesCat = e => { const cam = String(pick(e, ['categoria_caminho', 'caminho_categoria', 'categoria_completa', 'caminho']) || '').split(/\s*[>›|\/]\s*/).filter(Boolean).reverse();
  return [pick(e, ['subsubcategoria', 'sub_subcategoria', 'categoria_neta']), e.subcategoria, e.categoria, pick(e, ['categoria_pai', 'departamento']), ...cam, ...String(e.categoria || '').split(/\s*[>›|\/]\s*/).reverse()].filter(x => x && String(x).trim()).map(x => txt(x, 60)); };
const slugCat = s => semAcento(String(s || '')).replace(/ /g, '-').slice(0, 30);
// categoria da loja para o produto: cria a categoria (e o departamento) no painel se ainda não existir
async function atribuiCat(c, e) {
  if (c.perf) { await garanteCats(['grife', 'arabe', 'nicho', 'compativel']); const x = await categoriaPara({ nome: c.nome, marca: c.marca, categoria: '', perfume: true, padrao: { g: 'grife', gn: 'Grife' } }); return x || { g: 'grife', gn: 'Grife' }; }
  { const cats = (await lerConfig()).cats || [], sn = categoriaPeloNome(c.nome, '', cats); if (sn && !['grife', 'perfumes-arabes', 'arabe', 'nicho', 'compativel', 'nacional'].includes(sn)) { const y = cats.find(x => x.h === sn); return { g: sn, gn: y ? y.n : sn }; } }
  if (c.cls.h) { const r = await garanteCats([c.cls.h]); const g = r[c.cls.h] || c.cls.h; const cfg = await lerConfig(); const y = (cfg.cats || []).find(x => x.h === g); return { g, gn: y ? y.n : (c.cls.n || g) }; }
  const x = await categoriaPara({ nome: c.nome, marca: c.marca, categoria: c.cls.novo || e.subcategoria || e.categoria, perfume: false, padrao: null });
  return x || { g: slugCat(c.cls.novo) || 'outros', gn: c.cls.novo || 'Outros' };
}

// produto do ERP -> formato da loja
const PERF = /perfum|fragr|col[ôo]nia|eau de/i;
// unidades vendidas no PDV (últimos 90 dias), se o ERP mandar; undefined = o ERP não manda esse dado
const CAMPOS_VENDA = ['vendidos_90d', 'vendas_90d', 'qtd_vendida_90d', 'quantidade_vendida_90d', 'vendidos', 'total_vendido'];
const temVendas = e => CAMPOS_VENDA.some(k => e && e[k] !== undefined && e[k] !== null && String(e[k]).trim() !== '');
const vendasDe = e => Math.max(0, Math.round(num(pick(e, CAMPOS_VENDA)) || 0));

// nome da variação sem repetir o nome do produto: "Base Confort Matte Variação Base 02" vira "Base 02"
const semAc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function nomeVar(v, nome) {
  let r = txt(v, 120); const n = txt(nome, 200);
  if (n && semAc(r).startsWith(semAc(n))) r = r.slice(n.length);
  r = r.replace(/^[\s\-–:|,/.]+/, '').replace(/^(varia(ç|c)(ã|a)o|modelo)\b[\s\-–:]*/i, '').trim();
  return (r.length >= 2 ? r : txt(v, 60)).slice(0, 60);
}
function converte(e) {
  const vs = (Array.isArray(e.variantes) ? e.variantes : []).filter(v => v && (v.nome || v.preco));
  const base = num(e.preco_promocional) > 0 && num(e.preco_promocional) < num(e.preco) ? num(e.preco_promocional) : num(e.preco);
  const cls = erpCategoria({ nomes: nomesCat(e), nome: e.nome, marca: e.marca }), perf = !!cls.perfume;
  let mls, p, vl, custo, esg, vc = null;
  if (vs.length) {
    const ml = vs.map(v => parseInt(String(v.nome).match(/(\d{1,4})\s*ml/i)?.[1] || '', 10));
    const usaMl = perf && ml.every(Boolean) && new Set(ml).size === ml.length;
    mls = usaMl ? ml : vs.map((_, i) => i + 1);
    p = vs.map(v => num(v.preco) || base);
    vl = usaMl ? null : vs.map(v => nomeVar(v.nome, e.nome) || 'Opção');
    custo = vs.map(v => custoDe(v, e));
    // cor de cada variação, se o ERP mandar (hex); senão a IA pesquisa na importação
    const hx = v => { const c = String(v.cor_hex || v.hex || v.cor || v.codigo_cor || '').trim(); const m = c.match(/^#?([0-9a-f]{6})$/i); return m ? '#' + m[1].toLowerCase() : ''; };
    vc = usaMl ? null : vs.map(hx);
    const sem = vs.map((v, i) => (Number(v.estoque) <= 0 ? mls[i] : null)).filter(x => x !== null);
    esg = sem.length === mls.length ? 1 : sem;
  } else {
    const ml = perf ? parseInt(String(e.nome).match(/(\d{1,4})\s*ml/i)?.[1] || '', 10) : 0;
    mls = [ml || 1]; p = [base]; vl = ml ? null : ['Único']; custo = [custoDe(e, e)];
    esg = Number(e.estoque) <= 0 ? 1 : [];
  }
  const cat = txt(e.subcategoria || e.categoria, 40);
  const ds = descr(e), pe = pesoDe(e), dm = medidasDe(e), frases = txt(ds, 1200).split(/(?<=[.!?])\s+/);
  return {
    erpId: String(e.id || e.sku || ''), nome: txt(e.nome, 80), marca: txt(e.marca, 60) || 'Marca', perf, cls,
    imagens: (Array.isArray(e.imagens) ? e.imagens : []).map(seguro).filter(Boolean).slice(0, 15),
    vimg: vs.map(v => seguro(v.imagem)), video: seguro(e.video),
    dados: { m: txt(e.marca, 60) || 'Marca', n: txt(e.nome, 80), ...(perf ? { g: 'grife' } : { g: cat || 'maquiagem', gn: cat }), s: perf ? (cls.genero || generoDe(`${e.nome} ${e.subcategoria || ''} ${e.categoria || ''}`, e)) : 'Unissex', t: '',
      mls, p, ...(vl ? { vl } : {}), ...(vc && vc.some(Boolean) ? { vc } : {}), custo, esg, r: txt(frases[0], 150), d: txt(ds, 1200), ...(pe ? { pe } : {}), ...(dm ? { dm } : {}), ...(vendasDe(e) > 0 ? { pdv: vendasDe(e) } : {}), erp: String(e.id || e.sku || '') },
  };
}

const existe = (c, lista) => lista.find(p => p.erp && p.erp === c.erpId) || jaExiste({ nome: c.nome, marca: c.marca, slug: '' }, lista);
// produto que veio só da GO (sem ERP): o do ERP da Le Santinne fica no lugar dele
const soGo = p => p && p.go && !p.erp;

export async function erpListar() {
  const [L, loja] = await Promise.all([erpTodos({ novo: true }), listarProdutos({ todos: true })]);
  return L.filter(e => e && e.ativo !== false).map(e => {
    const c = converte(e), ja = existe(c, loja), d = c.dados;
    return { id: c.erpId, nome: c.nome, marca: c.marca, categoria: txt(e.categoria, 40), foto: c.imagens[0] || c.vimg.find(Boolean) || '', fotos: c.imagens.length, video: !!c.video,
      precos: d.p, opcoes: d.vl || d.mls.map(m => m + ' ml'), semEstoque: d.esg === 1, existe: ja && !soGo(ja) ? { k: ja.k, n: ja.n } : null, ...(soGo(ja) ? { trocaGo: { k: ja.k, n: ja.n } } : {}), perfume: c.perf };
  });
}

async function baixa(u) {
  const r = await fetch(u, { headers: { Accept: 'image/*,video/*' }, redirect: 'follow' });
  if (!r.ok) throw new Error(`não baixou (${r.status})`);
  const tipo = (r.headers.get('content-type') || '').split(';')[0];
  const tam = +r.headers.get('content-length') || 0;
  if (tam > 45e6) throw new Error('arquivo grande demais');
  return { buf: Buffer.from(await r.arrayBuffer()), tipo };
}

// produto que já está na loja: atualiza só descrição, custo, peso e medidas (não mexe em preço, fotos, estoque)
export async function erpAtualizar(id) {
  const lista = await erpTodos();
  const e = lista.find(x => String(x.id || x.sku) === String(id));
  if (!e) throw err('Produto não encontrado no ERP.', 404);
  const c = converte(e), loja = await listarProdutos({ todos: true }), ja = existe(c, loja);
  if (!ja) throw err('Esse produto ainda não está na loja.', 404);
  const p = await lerProduto(ja.k);
  if (!p) throw err('Produto não encontrado na loja.', 404);
  const { k, ativo, ordem, atualizado, ...atual } = p, d = c.dados, mudou = [];
  const novo = { ...atual };
  if (d.d && d.d !== atual.d) { novo.d = d.d; mudou.push('descrição'); if (!atual.r) novo.r = d.r; }
  if ((d.custo || []).some(Boolean) && d.custo.length === (atual.mls || []).length) { novo.custo = d.custo; mudou.push('custo'); }
  else if ((d.custo || []).some(Boolean)) mudou.push('custo não (as opções do ERP não batem com as da loja)');
  if (d.pe) { novo.pe = d.pe; mudou.push('peso'); }
  if (d.dm) { novo.dm = d.dm; mudou.push('medidas'); }
  // público (para ele/ela) e categoria: só corrige o que ficou no padrão
  if (d.s && d.s !== 'Unissex' && (!atual.s || atual.s === 'Unissex')) { novo.s = d.s; mudou.push(d.s === 'Feminino' ? 'público: para ela' : 'público: para ele'); }
  // categoria: reorganiza o que ficou no padrão ou com o nome cru do ERP (o que você mudou à mão fica)
  if (!atual.g || ['grife', 'maquiagem', 'outros', 'perfumes'].includes(atual.g) || nomesCat(e).some(n => slugCat(n) === atual.g)) {
    const x = await atribuiCat(c, e);
    if (x && x.g !== atual.g) { novo.g = x.g; if (x.gn) novo.gn = x.gn; mudou.push('categoria: ' + (x.gn || x.g)); }
  }
  if (!novo.erp && d.erp) novo.erp = d.erp;
  const { dados } = limparProduto({ ...novo, k });
  await salvarProduto(k, dados);
  return { k, mudou };
}

// o produto da GO com o mesmo nome vira o produto do ERP: nome, preços, opções, custo e estoque do ERP; fotos e textos ficam
async function erpAdota(ja, c, e) {
  const p = await lerProduto(ja.k);
  if (!p) throw err('Produto não encontrado na loja.', 404);
  const { k, ativo, ordem, atualizado, enc, vl, vc, vf, ...atual } = p, d = c.dados;
  const novo = { ...atual, n: d.n || atual.n, m: d.m || atual.m, mls: d.mls, p: d.p, custo: d.custo, esg: d.esg, erp: d.erp };
  if (d.vl) novo.vl = d.vl; if (d.vc) novo.vc = d.vc;
  if (vf && (vf.length === (d.mls || []).length)) novo.vf = vf;
  if (d.pe) novo.pe = d.pe; if (d.dm) novo.dm = d.dm;
  if (d.d && !atual.d) { novo.d = d.d; novo.r = atual.r || d.r; }
  try { const x = await atribuiCat(c, e); if (x) { novo.g = x.g; if (x.gn) novo.gn = x.gn; } } catch {}
  const { dados } = limparProduto({ ...novo, k });
  await salvarProduto(k, dados);
  return { produto: { k, n: dados.n, m: dados.m }, avisos: ['Já existia como produto da GO: agora é o produto da Le Santinne (ERP), com os preços e o estoque do ERP e sem o aviso de encomenda.'] };
}

export async function erpImportar(id, { mostrar = false } = {}) {
  const lista = await erpTodos();
  const e = lista.find(x => String(x.id || x.sku) === String(id));
  if (!e) throw err('Produto não encontrado no ERP.', 404);
  const c = converte(e), loja = await listarProdutos({ todos: true }), ja = existe(c, loja);
  if (soGo(ja)) return erpAdota(ja, c, e);
  if (ja) throw err(`Já existe na loja: ${ja.n} (${ja.k}). Não foi importado.`, 409);
  if (!c.nome) throw err('O produto do ERP está sem nome.', 422);
  if (c.dados.p.some(x => !(x > 0))) throw err('O produto do ERP está sem preço.', 422);
  const base = semAcento(`${c.nome}`).replace(/ /g, '-').slice(0, 36) || 'produto';
  let k = base, n = 2;
  while (loja.some(x => x.k === k) || await lerProduto(k)) k = `${base}-${n++}`;
  const avisos = [], fotos = {}, extras = [];
  // fotos: a 1ª é a principal, a 2ª vira a Foto 2, as outras vão para a galeria
  for (const [i, u] of c.imagens.entries()) {
    try {
      const { buf, tipo } = await baixa(u);
      if (!/^image\//.test(tipo)) throw new Error('não é imagem');
      const url = await guardarImagem(`produtos/${k}/${k}-${i + 1}.${(tipo.split('/')[1] || 'webp').replace('jpeg', 'jpg')}`, buf, tipo);
      if (!fotos.fr) fotos.fr = url; else if (!fotos.cf) fotos.cf = url; else extras.push(url);
    } catch (x) { avisos.push(`Foto ${i + 1} não veio: ${x.message}`); }
  }
  if (extras.length) fotos.fx = extras.slice(0, 12);
  // foto de cada cor/tom
  if (c.vimg.some(Boolean)) {
    const vf = [];
    for (const [i, u] of c.vimg.entries()) {
      if (!u) { vf.push(''); continue; }
      try { const { buf, tipo } = await baixa(u); vf.push(/^image\//.test(tipo) ? await guardarImagem(`produtos/${k}/${k}-cor-${i + 1}.${(tipo.split('/')[1] || 'webp').replace('jpeg', 'jpg')}`, buf, tipo) : ''); }
      catch { vf.push(''); avisos.push(`Foto da opção ${i + 1} não veio.`); }
    }
    if (vf.some(Boolean)) { fotos.vf = vf; if (!fotos.fr) fotos.fr = vf.find(Boolean); }
  }
  if (!fotos.fr) avisos.push('O produto veio sem foto: envie uma no editor ou use o Gerador.');
  if (c.video) {
    try { const { buf, tipo } = await baixa(c.video); if (!/^video\/(mp4|webm|quicktime)$/.test(tipo)) throw new Error('formato ' + tipo); fotos.st = [{ t: 'Vídeo', v: await guardarImagem(`videos/${k}/erp.${tipo.split('/')[1].replace('quicktime', 'mov')}`, buf, tipo) }]; }
    catch (x) { fotos.st = [{ t: 'Vídeo', v: c.video }]; avisos.push('O vídeo ficou pelo link do ERP (' + x.message + ').'); }
  }
  // cores das variações: as do ERP; as que faltarem, a IA pesquisa (a partir do nome de cada cor)
  const vl = c.dados.vl || [];
  if (vl.length > 1 && !(c.dados.vc || []).every(Boolean) && (CFG.mock || process.env.OPENAI_API_KEY)) {
    try {
      const r = await cores({ marca: c.marca, nome: c.nome, cores: vl, fotos: (fotos.vf || []).map(u => /^https:/.test(u) ? u : '') });
      const vc = vl.map((_, i) => (c.dados.vc || [])[i] || r.cores[i] || '');
      if (vc.some(Boolean)) c.dados.vc = vc;
      const n = vc.filter(Boolean).length; if (n < vl.length) avisos.push(`Cores: achei ${n} de ${vl.length}. Confira no editor.`);
    } catch (x) { avisos.push('Não consegui puxar as cores com a IA: ' + x.message); }
  }
  // categoria: liga sozinho (mesmo nome da categoria do ERP, palavras/marcas, ou a categoria do ERP)
  { const x = await atribuiCat(c, e); c.dados.g = x.g; if (x.gn) c.dados.gn = x.gn; }
  const { dados } = limparProduto({ ...c.dados, k, ...fotos });
  const ativo = mostrar && !!dados.fr;
  if (mostrar && !ativo) avisos.push('Ficou oculto porque veio sem foto.');
  const salvo = await salvarProduto(k, dados, { novo: true, ativo });
  return { produto: { k: salvo.k, n: salvo.n, m: salvo.m }, avisos };
}

// importa sozinho os produtos novos do ERP (os que ainda não estão na loja). Usado 1x por dia (Vercel Cron) e ao abrir o painel.
// Para no tempo limite; o que faltar entra na próxima vez. Produto com foto já entra visível; sem foto fica oculto.
// atualiza as vendas do PDV dos produtos que já estão na loja (só grava o que mudou)
export async function erpVendas({ segundos = 40 } = {}) {
  const t0 = Date.now(), L = await erpTodos();
  if (!L.some(temVendas)) return { vendas: false, atualizados: 0 };
  const porId = new Map(L.map(e => [String(e.id || e.sku || ''), e])), loja = await listarProdutos({ todos: true });
  let n = 0;
  for (const x of loja) {
    if ((Date.now() - t0) / 1000 > segundos) break;
    const e = x.erp && porId.get(String(x.erp));
    if (!e) continue;
    const v = vendasDe(e);
    if ((x.pdv || 0) === v) continue;
    const p = await lerProduto(x.k);
    if (!p) continue;
    const { k, ativo, ordem, atualizado, ...atual } = p;
    const { dados } = limparProduto({ ...atual, k, pdv: v });
    if (!v) delete dados.pdv;
    await salvarProduto(k, dados);
    n++;
  }
  return { vendas: true, atualizados: n };
}

export async function erpSincronizar({ segundos = 90 } = {}) {
  const t0 = Date.now(), L = await erpListar(), novos = L.filter(x => x.id && !x.existe), feitos = [], erros = [];
  for (const x of novos) {
    if ((Date.now() - t0) / 1000 > segundos) break;
    try { const r = await erpImportar(x.id, { mostrar: true }); feitos.push(r.produto.n); }
    catch (e) { erros.push(`${x.nome}: ${e.message}`); }
  }
  let vendas = null; try { vendas = await erpVendas({ segundos: Math.max(10, segundos - (Date.now() - t0) / 1000) }); } catch (e) { erros.push('vendas do PDV: ' + e.message); }
  return { vendas, novos: novos.length, importados: feitos.length, feitos: feitos.slice(0, 30), faltam: Math.max(0, novos.length - feitos.length - erros.length), erros: erros.slice(0, 10) };
}
