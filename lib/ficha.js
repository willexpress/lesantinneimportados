// Ficha de perfume pesquisada na internet (OpenAI com busca na web): notas, acordes, textos e fixação em horas.
// Serve para os perfumes que vieram do ERP sem ficha, e para atualizar os que já têm.
import { CFG, openai, extrairJSON } from './comum.js';

const GLIFOS = 'cit (cítricos), flor (flores), fru (frutas), baga (bagas/cassis), pim (pimentas/açafrão), pau (canela/cravo), folha (folhas/ervas/patchouli/chá), ramo (raízes/vetiver), anis (anis/estragão), cubo (açúcar/caramelo/mel), vag (baunilha/fava tonka), gota (almíscar/âmbar/aldeídos), grao (café/cacau/amêndoa), tam (tâmara/frutas secas), mad (madeiras/oud/couro), nuv (incenso/fumaça)';

// limite próprio (texto é barato): até 400 fichas por hora
const usos = [];
export function fichaNoLimite() {
  const agora = Date.now();
  while (usos.length && agora - usos[0] > 3600e3) usos.shift();
  if (usos.length >= 400) return false;
  usos.push(agora); return true;
}

export async function pesquisarFicha({ m = '', n = '', t = '', s = '', foto = '' }) {
  if (CFG.mock || !process.env.OPENAI_API_KEY) {
    return { achou: true, marca: m, nome: n, t: 'Eau de Parfum', s: s || 'Unissex', r: 'Bergamota, rosa e baunilha. Doce e macio.', d: 'Ficha de teste (modo sem OpenAI).', q: 'Para quem gosta de perfume doce.',
      a: [['Doce', 80], ['Floral', 60], ['Amadeirado', 40]], x: [['Bergamota', 'cit', '#e6d24a']], y: [['Rosa', 'flor', '#f4c6d6']], z: [['Baunilha', 'vag', '#d9b38c']],
      u: { Dia: 3, Noite: 4, Calor: 2, Frio: 4 }, v: { 'Fixação': 4, 'Projeção': 3 }, fh: [6, 8], fontes: [] };
  }
  const prompt = `Você monta a ficha de um perfume para uma loja brasileira.
O sistema da loja chama o produto de: "${[m, n].filter(Boolean).join(' ')}"${t ? ` (${t})` : ''}${s ? `, público ${s}` : ''}.
O nome pode vir bagunçado (ex.: "PERFUME ARABE X EDP 100ML", "Perf Y Edt 80ml"). Descubra qual é o perfume exato e confirme pela busca na web em fontes confiáveis: site oficial da marca primeiro, depois Fragrantica, Parfumo e grandes perfumarias.
Use SÓ notas confirmadas nas fontes. Não invente. Se não tiver certeza de qual perfume é, responda {"achou":false,"motivo":"..."}.
Para a fixação em horas, use o que as fontes e as avaliações de usuários relatam para esse perfume (ex.: votos de longevidade do Fragrantica). Dê uma faixa curta (no máximo 4 horas de diferença). Se não houver informação, use null.
Responda SÓ com um JSON neste formato:
{"achou":true,"marca":"marca oficial","nome":"nome oficial do perfume","t":"concentração e ano, ex: Eau de Parfum, 2021","s":"Feminino|Masculino|Unissex","c":"#hex da cor principal do frasco",
"r":"resumo curto: 3 notas e 2-3 adjetivos, até 90 caracteres","d":"descrição em 1-2 frases, com suas palavras","q":"Para quem ... (uma frase)",
"a":[["acorde em português",0-100],...4 a 5 itens],"x":[["nota de topo","glifo","#hex"],...até 4],"y":[["nota de coração","glifo","#hex"]],"z":[["nota de fundo","glifo","#hex"]],
"u":{"Dia":0-5,"Noite":0-5,"Calor":0-5,"Frio":0-5},"v":{"Fixação":0-5,"Projeção":0-5},"fh":[de,até] ou null,"fontes":["https://..."]}
Glifos permitidos: ${GLIFOS}. Notas e acordes em português. Textos com suas palavras, sem copiar frases das fontes.`;
  const content = [{ type: 'input_text', text: prompt }];
  if (/^https:\/\//.test(foto)) content.push({ type: 'input_image', image_url: foto });
  const pede = extra => openai().responses.create({ model: process.env.OPENAI_SEARCH_MODEL || CFG.visao, tools: [{ type: 'web_search', ...extra }], input: [{ role: 'user', content }] });
  let r; try { r = await pede({ search_context_size: 'medium' }); } catch { r = await pede({}); }
  const j = extrairJSON(r.output_text || '') || {};
  if (!j.achou || !Array.isArray(j.x)) return { achou: false, motivo: j.motivo || 'Não achei esse perfume com segurança.' };
  // fixação em horas: só aceita uma faixa que faça sentido
  if (Array.isArray(j.fh)) { const de = Math.round(+j.fh[0]), ate = Math.round(+j.fh[1]); j.fh = de >= 1 && ate >= de && ate <= 24 && ate - de <= 6 ? [de, ate] : null; } else j.fh = null;
  j.fontes = [].concat(j.fontes || []).filter(u => /^https:\/\//.test(String(u))).slice(0, 6);
  return j;
}
