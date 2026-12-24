import { CFG, openai, autorizado, negar, dentroDoLimite, lerCorpo, responder, extrairJSON, registrar, erroAmigavel } from '../lib/comum.js';
import { IDENTIFICAR, preencher, IDENTIFICAR_MAQ, preencherMaq } from '../lib/prompts.js';
import { cores } from '../lib/cores.js';
import { pesquisarFicha, fichaNoLimite } from '../lib/ficha.js';

// Passo 1: identifica o perfume na foto e busca as notas oficiais na internet.
export default async function handler(req, res) {
  if (req.method !== 'POST') return responder(res, 405, { erro: 'Use POST.' });
  if (!autorizado(req)) return negar(res);
  try {
    const corpo = await lerCorpo(req);
    if (corpo.acao === 'cores') return responder(res, 200, await cores(corpo));
    // ficha do perfume pesquisada na internet (notas, acordes, textos, fixação em horas)
    if (corpo.acao === 'ficha') {
      if (!fichaNoLimite()) return responder(res, 429, { erro: 'Muitas fichas nesta hora. Espere um pouco e continue.' });
      const ficha = await pesquisarFicha(corpo);
      registrar('ficha', { perfume: `${corpo.m} ${corpo.n}`, achou: !!ficha.achou });
      return responder(res, 200, { ficha });
    }
    const { foto, marca = '', nome = '', modo } = corpo;
    const maq = modo === 'maq';
    if (!foto) return responder(res, 400, { erro: 'Envie a foto do perfume.' });
    if (!dentroDoLimite(1)) return responder(res, 429, { erro: 'Limite de chamadas por hora atingido.' });

    if (CFG.mock && maq) {
      return responder(res, 200, { info: { marca: marca || 'Marca Teste', nome: nome || 'Produto Teste', cor: 'Rosa', categoria: 'gloss', confianca: 0.9,
        foto_mostra_caixa: false, tema: 'Tema de teste', tema_en: 'test theme', cores: ['#f4c6d6', '#1d2a55'], embalagem_descricao: 'test', textura: 'glossy',
        titulo_comercial: 'Brilho perolado que encanta', demonstracao: 'labios', ocasioes: [{ pt: 'Dia a dia', en: 'morning vanity' }, { pt: 'Festa', en: 'night clutch' }, { pt: 'Viagem', en: 'handbag' }], ocasioes_texto: 'Vai do dia a dia à festa: cabe na bolsa.', como_usar: [{ pt: 'Comece com a pele limpa e hidratada.', en: 'bare clean face' }, { pt: 'Aplique com as pontas dos dedos.', en: 'applying with fingertips' }, { pt: 'Espalhe bem e finalize.', en: 'final look' }], beneficios: [{ texto: 'Brilho perolado', icone: 'brilho' }, { texto: 'Textura não pegajosa', icone: 'gota' }, { texto: 'Chaveiro com pingente', icone: 'coracao' }, { texto: 'Cabe na bolsa', icone: 'mao' }],
        fontes: [], alertas: ['Modo de teste: nada foi enviado à OpenAI.'] } });
    }
    if (CFG.mock) {
      return responder(res, 200, { info: {
        marca: marca || 'Marca Teste', nome: nome || 'Perfume Teste', versao: '', concentracao: 'Eau de Parfum',
        volume_ml: 100, confianca: 0.9, foto_mostra_caixa: process.env.MOCK_CAIXA !== '0', frasco_descricao: 'test', caixa_descricao: 'test',
        notas: { topo: ['Laranja'], coracao: ['Rosa'], fundo: ['Baunilha'] },
        escolhidas: [{ pt: 'Laranja', en: 'Orange', camada: 'topo', tipo: 'fruta' }, { pt: 'Rosa', en: 'Rose', camada: 'coracao', tipo: 'flor' }, { pt: 'Baunilha', en: 'Vanilla', camada: 'fundo', tipo: 'especiaria' }],
        fontes: [], alertas: ['Modo de teste: nada foi enviado à OpenAI.'] } });
    }

    const dica = marca || nome ? `The shop says it is: ${[marca, nome].filter(Boolean).join(' ')}. Verify this.` : '';
    const r = await openai().responses.create({
      model: CFG.visao,
      tools: [{ type: 'web_search' }],
      input: [{ role: 'user', content: [
        { type: 'input_text', text: maq ? preencherMaq(IDENTIFICAR_MAQ, {}, { dica }) : preencher(IDENTIFICAR, {}, { dica }) },
        { type: 'input_image', image_url: foto },
      ] }],
    });
    const info = extrairJSON(r.output_text || '');
    info.alertas ||= [];
    if ((info.confianca ?? 0) < 0.7) info.alertas.unshift(maq ? 'A IA não tem certeza de qual produto é. Confira marca, nome e cor antes de gerar.' : 'A IA não tem certeza de qual perfume é. Confira marca, nome e versão antes de gerar.');
    if (!maq && !(info.escolhidas || []).length) info.alertas.unshift('As notas oficiais não foram confirmadas. A aquarela e as notas ficam bloqueadas até você conferir.');
    registrar('identificar', { modo: maq ? 'maq' : 'perfume', perfume: `${info.marca} ${info.nome}`, confianca: info.confianca });
    return responder(res, 200, { info });
  } catch (e) {
    registrar('erro_identificar', { msg: e.message });
    return responder(res, 500, { erro: erroAmigavel(e) });
  }
}

