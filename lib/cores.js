import { CFG, openai, dentroDoLimite, extrairJSON, registrar } from './comum.js';

// Cores das opções (tons) de um produto: pesquisa na internet o hex de cada cor e confere nas fotos, se houver.
export async function cores({ marca = '', nome = '', cores: L = [], fotos = [] }) {
  const nomes = (Array.isArray(L) ? L : []).slice(0, 40).map(x => String(x || '').slice(0, 40));
  if (!nomes.length) return { cores: [] };
  if (CFG.mock) {
    // modo de teste: cores fixas a partir do nome, sem chamar a OpenAI
    const h = t => '#' + [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).padStart(6, '0').slice(-6);
    return { cores: nomes.map(h), mock: true };
  }
  if (!dentroDoLimite(1)) throw Object.assign(new Error('Limite de chamadas por hora atingido.'), { status: 429 });
  const imgs = (Array.isArray(fotos) ? fotos : []).slice(0, nomes.length).map((u, i) => ({ u: String(u || ''), i })).filter(x => /^(https:\/\/|data:image\/)/.test(x.u)).slice(0, 12);
  const content = [{ type: 'input_text', text: `Makeup product: "${marca} ${nome}". Its shades/colors are, in this order: ${nomes.map((n, i) => `${i + 1}. ${n}`).join('; ')}.
Use web search (brand official site first, then reliable beauty retailers and swatch photos) to find the real color of EACH shade as it looks in the product (the formula/pan, not the packaging).
${imgs.length ? `Some product photos per shade are attached; photo labels: ${imgs.map(x => `photo for shade ${x.i + 1}`).join(', ')}. Use them to confirm the tone.` : ''}
Answer ONLY with JSON: {"cores": ["#rrggbb" or "" if unknown, ... one per shade in the same order]}` }];
  for (const x of imgs) content.push({ type: 'input_image', image_url: x.u });
  const r = await openai().responses.create({ model: CFG.visao, tools: [{ type: 'web_search' }], input: [{ role: 'user', content }] });
  const j = extrairJSON(r.output_text || '') || {};
  const out = nomes.map((_, i) => { const c = String((j.cores || [])[i] || ''); return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : ''; });
  registrar('cores', { produto: `${marca} ${nome}`.trim(), n: out.filter(Boolean).length });
  return { cores: out };
}
