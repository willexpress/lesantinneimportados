import { CFG, openai, autorizado, negar, dentroDoLimite, lerCorpo, responder, arquivo, registrar, erroAmigavel, dataUrlParaBuffer } from '../lib/comum.js';
import { PROMPTS, TAMANHOS, preencher, PROMPTS_MAQ, TAMANHOS_MAQ, preencherMaq, PROMPTS_BEN, FORMATOS_BEN, preencherBen } from '../lib/prompts.js';

// Passo 2: gera UMA imagem (original, caixa, aquarela, notas ou sensory_campaign). A página chama uma vez por imagem,
// assim cada uma pode ser refeita sozinha e uma falha não apaga as outras.
export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Use POST.' });
  if (!autorizado(req)) return negar(res);
  try {
    const { tipo, foto, fotoCaixa, info = {}, modo, v, formato } = await lerCorpo(req);
    if (modo === 'maq') return maquiagem(res, { tipo, foto, fotoCaixa, info, v: Math.max(0, Math.min(20, parseInt(v, 10) || 0)), formato: FORMATOS_BEN[formato] ? formato : 'quadrado' });
    if (!PROMPTS[tipo] || tipo === 'validar') return responder(res, 400, { erro: 'Tipo de imagem desconhecido.' });
    if (!foto) return responder(res, 400, { erro: 'Envie a foto do perfume.' });
    if ((tipo === 'caixa' || tipo === 'caixa_sozinha') && !info.foto_mostra_caixa && !fotoCaixa)
      return responder(res, 422, { erro: 'A foto não mostra a caixa. Clique em "Enviar foto da caixa" e mande uma foto da caixa original: o sistema não inventa embalagem.' });
    if ((tipo === 'aquarela' || tipo === 'notas' || tipo === 'sensory_campaign') && (info.escolhidas || []).length < 3)
      return responder(res, 422, { erro: 'Faltam as 3 notas confirmadas. Preencha as notas antes de gerar esta imagem.' });
    if (!dentroDoLimite(1)) return responder(res, 429, { erro: 'Limite de imagens por hora atingido.' });

    const tamanho = TAMANHOS[tipo];
    if (CFG.mock) {
      const { buf } = dataUrlParaBuffer(foto);
      await new Promise(r => setTimeout(r, 600));
      return responder(res, 200, { tipo, tamanho, imagem: `data:image/jpeg;base64,${buf.toString('base64')}`, mock: true });
    }

    const prompt = preencher(PROMPTS[tipo], info);
    const comum = { model: CFG.imagem, prompt, size: tamanho, quality: CFG.qualidade, output_format: 'webp', output_compression: 82, n: 1 };
    let r;
    if (tipo === 'notas') {
      r = await openai().images.generate(comum);
    } else {
      const refs = [await arquivo(foto, 'perfume.png')];
      if ((tipo === 'caixa' || tipo === 'caixa_sozinha') && fotoCaixa) refs.push(await arquivo(fotoCaixa, 'caixa.png'));
      r = await openai().images.edit({ ...comum, image: refs });
    }
    const b64 = r.data?.[0]?.b64_json;
    if (!b64) throw new Error('A OpenAI não devolveu a imagem. Tente de novo.');
    registrar('imagem', { tipo, perfume: `${info.marca || ''} ${info.nome || ''}`.trim(), tamanho, uso: r.usage || null });
    return responder(res, 200, { tipo, tamanho, imagem: `data:image/webp;base64,${b64}`, uso: r.usage || null });
  } catch (e) {
    registrar('erro_imagem', { msg: e.message });
    return responder(res, 500, { erro: erroAmigavel(e) });
  }
}

// Maquiagem: foto principal, com a caixa, desenho, criativas (variações com o tema) e recortadas (ângulos)
async function maquiagem(res, { tipo, foto, fotoCaixa, info, v, formato }) {
  try {
    if (PROMPTS_BEN[tipo]) return beneficio(res, { tipo, foto, info, v, formato });
    if (!PROMPTS_MAQ[tipo]) return responder(res, 400, { erro: 'Tipo de imagem desconhecido.' });
    if (!foto) return responder(res, 400, { erro: 'Envie a foto do produto.' });
    if (tipo === 'caixa' && !info.foto_mostra_caixa && !fotoCaixa)
      return responder(res, 422, { erro: 'A foto não mostra a caixa. Envie uma foto da caixa original ou use "Buscar a caixa na internet": o sistema não inventa embalagem.' });
    if (!dentroDoLimite(1)) return responder(res, 429, { erro: 'Limite de imagens por hora atingido.' });
    const tamanho = TAMANHOS_MAQ[tipo];
    if (CFG.mock) {
      const { buf } = dataUrlParaBuffer(foto);
      await new Promise(r => setTimeout(r, 600));
      return responder(res, 200, { tipo, tamanho, imagem: `data:image/jpeg;base64,${buf.toString('base64')}`, mock: true });
    }
    const prompt = preencherMaq(PROMPTS_MAQ[tipo], info, { v });
    const refs = [await arquivo(foto, 'produto.png')];
    if (tipo === 'caixa' && fotoCaixa) refs.push(await arquivo(fotoCaixa, 'caixa.png'));
    const r = await openai().images.edit({ model: CFG.imagem, prompt, size: tamanho, quality: CFG.qualidade, output_format: 'webp', output_compression: 82, n: 1, image: refs });
    const b64 = r.data?.[0]?.b64_json;
    if (!b64) throw new Error('A OpenAI não devolveu a imagem. Tente de novo.');
    registrar('imagem', { tipo: 'maq-' + tipo, perfume: `${info.marca || ''} ${info.nome || ''}`.trim(), tamanho, uso: r.usage || null });
    return responder(res, 200, { tipo, tamanho, imagem: `data:image/webp;base64,${b64}`, uso: r.usage || null });
  } catch (e) {
    registrar('erro_imagem', { msg: e.message });
    return responder(res, 500, { erro: erroAmigavel(e) });
  }
}

// Benefícios: gera só a fotografia (sem texto). Os textos e ícones são desenhados no painel.
// Se o modelo não aceitar o tamanho pedido, tenta um tamanho padrão e o painel recorta na proporção certa (sem esticar).
async function beneficio(res, { tipo, foto, info, v, formato }) {
  try {
    if (!foto) return responder(res, 400, { erro: 'Envie a foto do produto.' });
    if (!dentroDoLimite(1)) return responder(res, 429, { erro: 'Limite de imagens por hora atingido.' });
    const F = FORMATOS_BEN[formato];
    if (CFG.mock) {
      const { buf } = dataUrlParaBuffer(foto);
      await new Promise(r => setTimeout(r, 500));
      return responder(res, 200, { tipo, tamanho: F.gera, formato, imagem: `data:image/jpeg;base64,${buf.toString('base64')}`, mock: true });
    }
    const prompt = preencherBen(tipo, info, { v, formato });
    const refs = [await arquivo(foto, 'produto.png')];
    const pede = size => openai().images.edit({ model: CFG.imagem, prompt, size, quality: CFG.qualidade, output_format: 'webp', output_compression: 82, n: 1, image: refs });
    let r, tamanho = F.gera, aviso = '';
    try { r = await pede(tamanho); }
    catch (e) {
      if (!/size|dimension|resolution/i.test(e.message || '')) throw e;
      tamanho = F.reserva; aviso = `O modelo não aceitou ${F.gera}; gerei em ${tamanho} e ajustei a proporção sem esticar.`;
      r = await pede(tamanho);
    }
    const b64 = r.data?.[0]?.b64_json;
    if (!b64) throw new Error('A OpenAI não devolveu a imagem. Tente de novo.');
    registrar('imagem', { tipo: 'maq-' + tipo, perfume: `${info.marca || ''} ${info.nome || ''}`.trim(), tamanho, uso: r.usage || null });
    return responder(res, 200, { tipo, tamanho, formato, aviso, imagem: `data:image/webp;base64,${b64}`, uso: r.usage || null });
  } catch (e) {
    registrar('erro_imagem', { msg: e.message });
    return responder(res, 500, { erro: erroAmigavel(e) });
  }
}
