// Liga cada produto importado (ERP ou Franqueados Club GO) a uma categoria da loja, sozinho.
// Ordem: 1) categoria do painel com o mesmo nome da categoria de origem; 2) palavras/marcas de cada categoria
// (com busca automática para árabe, nicho, grife, nacional e perfume); 3) a própria categoria de origem.
import { lerConfig } from './banco.js';

const PRE = {compativel:'compativel,compatível,inspirado,inspirada,inspiracao,contratipo,similar,dupe,versao,referencia olfativa',arabe:'arab,lattafa,armaf,al wataniah,maison alhambra,fragrance world,afnan,rasasi,ajmal,al haramain,french avenue,orientica,paris corner,swiss arabian,zimaya,ard al zaafaran,khadlaj,emper,arabiyat,asdaaf,nabeel,al rehab,riiffs,gulf orchid,maison asrar,fakhar,khamrah,club de nuit,hawas,bade\'e al oud,yara',nicho:'nicho,niche,xerjoff,creed,parfums de marly,kurkdjian,initio,kilian,amouage,nishane,roja,byredo,le labo,mancera,montale,tiziana terenzi,nasomatto,memo paris,frederic malle,maison margiela,replica,diptyque,penhaligon,clive christian,bond no,ormonde jayne,serge lutens,orto parisi,sospiro,boadicea,electimuss,matiere premiere,juliette has a gun,ex nihilo,louis vuitton,atelier cologne',grife:'dior,chanel,armani,yves saint laurent,ysl,carolina herrera,paco rabanne,rabanne,prada,versace,dolce,gabbana,valentino,lancome,givenchy,hugo boss,boss,azzaro,jean paul gaultier,gaultier,calvin klein,montblanc,burberry,gucci,bvlgari,bulgari,hermes,cartier,tommy hilfiger,ralph lauren,lacoste,mugler,thierry mugler,kenzo,davidoff,narciso rodriguez,marc jacobs,viktor,coach,jimmy choo,ferragamo,moschino,diesel,antonio banderas,banderas,britney,ariana grande,nina ricci,issey miyake,guerlain,tom ford,mercedes',nacional:'natura,boticario,o boticario,eudora,ciclo,jequiti,avon,mahogany,phebo,granado,quem disse berenice,lojas rede,água de cheiro,agua de cheiro,hinode,racco,mary kay,up essencia,inspira',perfume:'perfume,eau de parfum,eau de toilette,eau de cologne,parfum,edp,edt,elixir,colonia,body splash,extrait'};
const sa = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slug = s => sa(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
const tipoDe = y => { const s = sa(y.n + ' ' + (y.pal || '')); if (/capilar|hair|body/.test(s)) return ''; const k = ['compat', 'arabe', 'nicho', 'grife', 'nacion'].find(k => s.includes(k)) || (s.includes('perfum') ? 'perfume' : ''); return k === 'nacion' ? 'nacional' : k === 'compat' ? 'compativel' : k; };
export const palavrasDe = y => { const k = tipoDe(y); return [...String(y.pal || '').split(','), ...(k ? PRE[k].split(',') : [])].map(w => sa(w).trim()).filter(w => w.length > 1); };
const ehPerfumeCat = y => !!tipoDe(y);

export async function categoriaPara({ nome = '', marca = '', categoria = '', perfume = false, padrao = null }) {
  let cats = [];
  try { cats = ((await lerConfig()).cats || []).filter(y => !y.off || true); } catch { cats = []; }
  const nm = sa(nome + ' ' + marca), cs = sa(categoria).trim(), cg = slug(categoria);
  // 1) mesmo nome (ou código) da categoria de origem
  let geral = null;
  if (cs) { const y = cats.find(y => sa(y.n).trim() === cs || y.h === cg); if (y && perfume && tipoDe(y) === 'perfume') geral = y; else if (y && (!perfume || ehPerfumeCat(y))) return { g: y.h, gn: y.n }; }
  // 2) palavras e marcas (perfume só vai para categoria de perfume; maquiagem nunca vai para categoria de perfume)
  const ok = y => (perfume ? ehPerfumeCat(y) : !ehPerfumeCat(y) || String(y.pal || '').trim()) && palavrasDe(y).some(w => nm.includes(w));
  const esp = cats.filter(y => tipoDe(y) && tipoDe(y) !== 'perfume').sort((a, b) => (tipoDe(b) === 'compativel') - (tipoDe(a) === 'compativel')), ger = cats.filter(y => !esp.includes(y));
  const y = (perfume ? [...esp, ...ger] : cats).find(ok);
  if (y) return { g: y.h, gn: y.n };
  if (geral) return { g: geral.h, gn: geral.n };
  // 3) a categoria de origem vira a categoria (aparece sozinha no painel e na loja)
  if (padrao) return padrao;
  if (cs && !perfume) return { g: cg, gn: String(categoria).trim().slice(0, 40) };
  return null;
}

// público do perfume pelo campo do ERP ou pelo nome (feminino/fem/lady/pour femme… ; masculino/masc/homme/for men…)
export function generoDe(texto = '', e = {}) {
  const f0 = String(e?.genero || e?.publico || e?.sexo || e?.gender || '').toLowerCase();
  if (/fem|mulher|women|woman|her/.test(f0)) return 'Feminino';
  if (/masc|homem|men|man|him/.test(f0)) return 'Masculino';
  if (/uni/.test(f0)) return 'Unissex';
  const t = ' ' + String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ') + ' ';
  const fem = / (feminino|feminina|fem|femme|pour femme|woman|women|for her|her|lady|ladies|girl|mulher|ela) /.test(t);
  const mas = / (masculino|masculina|masc|homme|pour homme|men|man|for him|him|mr|boy|homem|ele|gentleman) /.test(t);
  if (/ unissex | unisex /.test(t) || (fem && mas)) return 'Unissex';
  return fem ? 'Feminino' : mas ? 'Masculino' : 'Unissex';
}


/* ===== estrutura de categorias para os produtos do ERP: departamento › subcategoria ===== */
export const ARVORE = [{"h":"maquiagem","n":"Maquiagem","pai":"","pal":""},{"h":"batom-e-gloss","n":"Batom e Gloss","pai":"maquiagem","pal":"batom,gloss,lip tint,lip oil,lipstick,lip balm,balm labial,hidratante labial,tinta labial,lip gloss,lip matte"},{"h":"lapis-labial","n":"Lápis Labial","pai":"maquiagem","pal":"lapis labial,lapis de boca,contorno labial,lip liner"},{"h":"labios","n":"Lábios","pai":"maquiagem","pal":"labial,labios,boca"},{"h":"cilios-posticos","n":"Cílios Postiços","pai":"maquiagem","pal":"cilios postico,cilios posticos,cilio postico,cola de cilios,cola para cilios,cilios tufo,cilios fio a fio,cilios"},{"h":"mascara-de-cilios","n":"Máscara de Cílios","pai":"maquiagem","pal":"mascara de cilios,mascara para cilios,rimel,mascara alongadora,mascara volume"},{"h":"delineador","n":"Delineador","pai":"maquiagem","pal":"delineador,eyeliner,caneta delineadora,lapis de olho,lapis para olhos,kajal"},{"h":"sombras","n":"Sombras","pai":"maquiagem","pal":"sombra"},{"h":"paletas","n":"Paletas","pai":"maquiagem","pal":"paleta,palette"},{"h":"sobrancelhas","n":"Sobrancelhas","pai":"maquiagem","pal":"sobrancelha,brow,gel fixador de sobrancelha"},{"h":"olhos","n":"Olhos","pai":"maquiagem","pal":"olhos,glitter,pigmento"},{"h":"base","n":"Base","pai":"maquiagem","pal":"base liquida,base matte,base facial,base mousse,base bastao,base stick,foundation,base cobertura,base alta cobertura,base hd"},{"h":"corretivo","n":"Corretivo","pai":"maquiagem","pal":"corretivo,concealer"},{"h":"primer","n":"Primer","pai":"maquiagem","pal":"primer,pre maquiagem,pre-maquiagem"},{"h":"pos","n":"Pós","pai":"maquiagem","pal":"po compacto,po solto,po translucido,po facial,po banana,po matte,po iluminado,po hd,po de arroz"},{"h":"rosto","n":"Rosto","pai":"maquiagem","pal":"blush,iluminador,bronzer,bronzeador facial,contorno,highlighter,bruma fixadora,spray fixador,fixador de maquiagem,rosto"},{"h":"perfumaria","n":"Perfumaria","pai":"","pal":""},{"h":"grife","n":"Grife","pai":"perfumaria","pal":""},{"h":"arabe","n":"Árabes","pai":"perfumaria","pal":""},{"h":"nicho","n":"Nicho","pai":"perfumaria","pal":""},{"h":"compativel","n":"Compatível","pai":"perfumaria","pal":"compativel,inspirado,inspiracao,inspirada,contratipo,similar,dupe,versao,referencia olfativa"},{"h":"cabelo","n":"Cabelo","pai":"","pal":""},{"h":"shampoo","n":"Shampoo","pai":"cabelo","pal":"shampoo,xampu,co-wash,cowash"},{"h":"condicionador","n":"Condicionador","pai":"cabelo","pal":"condicionador"},{"h":"mascara-capilar","n":"Máscara Capilar","pai":"cabelo","pal":"mascara capilar,mascara de hidratacao,mascara hidratante,mascara de nutricao,mascara de reconstrucao,banho de creme"},{"h":"tratamento-capilar","n":"Tratamento Capilar","pai":"cabelo","pal":"tratamento capilar,ampola,reconstrutor,hidratacao capilar,cronograma capilar,tonico capilar,acidificante,botox capilar,progressiva"},{"h":"finalizadores","n":"Finalizadores","pai":"cabelo","pal":"finalizador,leave-in,leave in,creme de pentear,creme para pentear,gelatina capilar,gel capilar,mousse capilar,ativador de cachos,spray capilar,protetor termico,pomada capilar,fluido capilar"},{"h":"oleos-e-seruns","n":"Óleos e Séruns","pai":"cabelo","pal":"oleo capilar,serum capilar,reparador de pontas,oleo de argan,oleo para cabelo,oleo reparador"},{"h":"perfume-capilar","n":"Perfume Capilar","pai":"cabelo","pal":"perfume capilar,hair mist,perfume para cabelo,body e hair,hair perfume"},{"h":"acessorios-de-cabelo","n":"Acessórios de Cabelo","pai":"cabelo","pal":"presilha,laco,tiara,elastico,piranha,xuxinha,scrunchie,bico de pato,escova de cabelo,escova,pente,touca,faixa de cabelo,grampo,prendedor"},{"h":"skincare","n":"Skincare","pai":"","pal":""},{"h":"limpeza-e-demaquilantes","n":"Limpeza e Demaquilantes","pai":"skincare","pal":"demaquilante,micelar,sabonete facial,gel de limpeza,espuma de limpeza,lenco demaquilante,oleo de limpeza,limpeza facial"},{"h":"protetor-solar","n":"Protetor Solar","pai":"skincare","pal":"protetor solar,fps,filtro solar,sunscreen,protetor facial"},{"h":"serum","n":"Sérum","pai":"skincare","pal":"serum facial,serum,acido hialuronico,vitamina c,niacinamida,retinol"},{"h":"tonicos-faciais","n":"Tônicos Faciais","pai":"skincare","pal":"tonico facial,tonico,agua termal,adstringente"},{"h":"hidratantes","n":"Hidratantes","pai":"skincare","pal":"hidratante facial,gel hidratante,creme hidratante,creme facial,hidratante"},{"h":"cuidados-faciais","n":"Cuidados Faciais","pai":"skincare","pal":"mascara facial,esfoliante facial,area dos olhos,olheiras,patch,facial,cravos,acne,anti-idade,antissinais,clareador"},{"h":"corpo","n":"Corpo e Banho","pai":"","pal":""},{"h":"body-splash","n":"Body Splash","pai":"corpo","pal":"body splash,body mist,splash"},{"h":"cuidados-corporais","n":"Cuidados com o Corpo","pai":"corpo","pal":"corporal,body lotion,locao,esfoliante corporal,sabonete,oleo corporal,desodorante,creme para maos,creme para os pes,manteiga corporal,hidratante corporal"},{"h":"unhas","n":"Unhas","pai":"","pal":""},{"h":"esmaltes-e-cuidados","n":"Esmaltes e Cuidados","pai":"unhas","pal":"esmalte,top coat,base para unhas,base fortalecedora,removedor,fortalecedor,oleo de cuticula,cuticula,secante"},{"h":"unhas-posticas","n":"Unhas Postiças","pai":"unhas","pal":"unha postica,unhas posticas,tips,cola de unha,cola para unha,unhas adesivas"},{"h":"acessorios-para-unhas","n":"Acessórios para Unhas","pai":"unhas","pal":"lixa,alicate,palito,separador de dedos,kit manicure,cortador de unha,espatula"},{"h":"acessorios","n":"Acessórios de Beleza","pai":"","pal":""},{"h":"pinceis","n":"Pincéis de Maquiagem","pai":"acessorios","pal":"pincel,pinceis,kit de pinceis"},{"h":"esponjas-e-aplicadores","n":"Esponjas e Aplicadores","pai":"acessorios","pal":"esponja,aplicador,puff,blender"},{"h":"necessaires-e-bolsas","n":"Necessaires e Bolsas","pai":"acessorios","pal":"necessaire,bolsa,estojo,porta maquiagem,frasqueira"},{"h":"pedrarias","n":"Pedrarias","pai":"acessorios","pal":"pedraria,strass,pedrinha"}];
// nome da categoria no ERP (sem acento, minúsculo) -> categoria da loja ('@perfume' = perfume, '' = descobrir pelo nome do produto)
export const ALIAS_ERP = {"acessorios de beleza":"acessorios","esponjas e aplicadores":"esponjas-e-aplicadores","necessaires e bolsas":"necessaires-e-bolsas","pinceis de maquiagem":"pinceis","artesanato":"pedrarias","pedrarias":"pedrarias","cabelo":"cabelo","acessorios de cabelo":"acessorios-de-cabelo","presilhas e lacos":"acessorios-de-cabelo","condicionador":"condicionador","finalizadores":"finalizadores","oleos e seruns":"oleos-e-seruns","perfume capilar":"perfume-capilar","shampoo":"shampoo","tratamento capilar":"tratamento-capilar","mascara capilar":"mascara-capilar","oleo capilar":"oleos-e-seruns","escova de cabelo":"acessorios-de-cabelo","maquiagem":"maquiagem","labios":"labios","batom e gloss":"batom-e-gloss","lapis labial":"lapis-labial","olhos":"olhos","cilios posticos":"cilios-posticos","delineador":"delineador","mascara de cilios":"mascara-de-cilios","sombras":"sombras","paletas":"paletas","rosto":"rosto","base":"base","pos":"pos","corretivo":"corretivo","primer":"primer","gloss labial":"batom-e-gloss","lapis para sobrancelha":"sobrancelhas","acessorio para cilios":"cilios-posticos","esponja de maquiagem":"esponjas-e-aplicadores","perfumaria":"@perfume","perfume":"@perfume","perfumes":"@perfume","feminino":"@perfume","masculino":"@perfume","skincare":"skincare","cuidados faciais":"cuidados-faciais","hidratantes":"hidratantes","limpeza e demaquilantes":"limpeza-e-demaquilantes","protetor solar":"protetor-solar","serum":"serum","tonicos faciais":"tonicos-faciais","cuidados com a pele":"?skincare","corpo":"corpo","body splash":"body-splash","unhas":"unhas","acessorios para unhas":"acessorios-para-unhas","esmaltes e cuidados":"esmaltes-e-cuidados","unhas posticas":"unhas-posticas","outros":"","beleza e cosmeticos":""};
const pals = c => String(c.pal || '').split(',').map(w => sa(w).trim()).filter(w => w.length > 1);
const temPal = (txt, w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(s|es)?([^a-z0-9]|$)').test(txt);
// a palavra mais comprida que aparece no nome escolhe a categoria (ex.: "perfume capilar" ganha de "perfume")
const melhor = (txt, cands) => { let b = null, bl = 0; for (const c of cands) for (const w of pals(c)) if (w.length > bl && temPal(txt, w)) { b = c; bl = w.length; } return b; };
const PERF_NOME = /(^|[^a-z])(perfume|eau de parfum|eau de toilette|eau de cologne|parfum|edp|edt|extrait|colonia|deo colonia)([^a-z]|$)/;
const NAO_PERF = /capilar|hair|body splash|body mist|splash|para cabelo/;
const GERAIS = ['labios', 'olhos', 'rosto'];

/** Classifica um produto do ERP pela árvore (sem ler o banco).
 *  nomes: categorias do ERP, da mais específica para a mais geral. Devolve { perfume, genero } ou { h } ou { novo: nome }. */
export function erpCategoria({ nomes = [], nome = '', marca = '' }) {
  const ns = nomes.map(x => sa(x).replace(/\s+/g, ' ').trim()).filter(Boolean);
  const txt = sa(nome + ' ' + marca).replace(/[^a-z0-9]+/g, ' ');
  const genero = ns.includes('feminino') ? 'Feminino' : ns.includes('masculino') ? 'Masculino' : '';
  let alvo = null, desconhecido = '';
  for (const n of ns) {
    if (n in ALIAS_ERP) { alvo = ALIAS_ERP[n]; break; }
    const y = ARVORE.find(c => sa(c.n) === n); if (y) { alvo = y.h; break; }
    if (!desconhecido) desconhecido = nomes[ns.indexOf(n)];
  }
  const perfNome = PERF_NOME.test(txt) && !NAO_PERF.test(txt);
  if (alvo === '@perfume') return NAO_PERF.test(txt) ? { h: melhor(txt, ARVORE.filter(c => c.pai && c.pai !== 'perfumaria'))?.h || 'body-splash' } : { perfume: true, genero };
  let reserva = '';
  if (alvo && alvo[0] === '?') { reserva = alvo.slice(1); alvo = null; }
  if (alvo) {
    const y = ARVORE.find(c => c.h === alvo);
    // departamento ou subcategoria geral (Rosto, Olhos, Lábios): tenta a subcategoria certa pelo nome do produto
    if (y && (!y.pai || GERAIS.includes(y.h))) { const dep = y.pai || y.h; const b = melhor(txt, ARVORE.filter(c => c.pai === dep)); if (b) return { h: b.h }; }
    return { h: alvo };
  }
  // "Outros", "Beleza e Cosméticos" ou categoria desconhecida: descobre pelo nome do produto
  if (perfNome) return { perfume: true, genero };
  const b = melhor(txt, ARVORE.filter(c => c.pai && c.pai !== 'perfumaria'));
  if (b) return { h: b.h };
  if (reserva) return { h: reserva };
  if (desconhecido && !['outros', 'beleza e cosmeticos'].includes(sa(desconhecido).trim())) return { novo: String(desconhecido).trim().slice(0, 40) };
  return { h: 'outros', n: 'Outros' };
}

/** Garante que as categorias (e o departamento de cada uma) existam no painel. Devolve o código real de cada uma. */
export async function garanteCats(hs) {
  const { salvarConfig } = await import('./banco.js');
  const cfg = await lerConfig(); const cats = Array.isArray(cfg.cats) ? cfg.cats.map(x => ({ ...x })) : []; let mudou = false; const real = {};
  const poe = (h, n, pai, pal) => {
    let y = cats.find(c => c.h === h) || cats.find(c => sa(c.n).trim() === sa(n).trim());
    if (!y) { y = { h, n, pal: pal || '', img: '', off: false, ...(pai ? { pai } : {}) }; cats.push(y); mudou = true; }
    else if (pai && !y.pai && y.h !== pai) { y.pai = pai; mudou = true; }
    real[h] = y.h; return y.h;
  };
  for (const h of hs) {
    const y = ARVORE.find(c => c.h === h);
    if (y) { const pai = y.pai ? poe(y.pai, ARVORE.find(c => c.h === y.pai).n, '', '') : ''; poe(y.h, y.n, pai, y.pal); }
    else if (h === 'outros') poe('outros', 'Outros', '', '');
  }
  if (mudou) await salvarConfig({ cats });
  return real;
}

// ---------- categoria pelo NOME do produto (corrige o que veio errado do ERP) ----------
// regras na ordem: a primeira que bate decide. Cada regra tem a categoria preferida e as alternativas, se a loja não tiver a primeira.
const nzN = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const CABELO = ['cabelo', 'shampoo', 'condicionador', 'mascara-capilar', 'tratamento-capilar', 'finalizadores', 'oleos-e-seruns', 'perfume-capilar', 'acessorios-de-cabelo'];
const PERFS = ['grife', 'perfumes-arabes', 'arabe', 'nicho', 'compativel', 'nacional', 'perfumes', 'perfumaria'];
const REGRAS_NOME = [
  [/\b(arabe|lattafa|arabiv|lail maleki|wazeer|al wataniah|maison alhambra|armaf|afnan|rasasi|al haramain)\b/, ['perfumes-arabes', 'arabe'], { perf: 1 }],
  [/\b(edp|edt|eau de parfum|eau de toilette|parfum|deo colonia|perfume)\b|\b(million|la vie est belle|olympea|good girl|212 )/, ['grife', 'perfumes', 'perfumaria'], { perf: 1, nao: /\b(capilar|cabelo|hair|body splash)\b/ }],
  [/\b(perfume capilar|hair mist|perfume para cabelo)\b/, ['perfume-capilar', 'cabelo']],
  [/\b(shampoo|xampu|sh reg)\b/, ['shampoo', 'cabelo']],
  [/\b(condicionador|cond )\b/, ['condicionador', 'cabelo'], { nao: /mascara condicionante/ }],
  [/\b(oleo capilar|oleo de cabelo|oleo para cabelo|serum capilar|oleo de argan|elixir|glossing oil|dark oil|oil final|oleo reparador)\b/, ['oleos-e-seruns', 'cabelo']],
  [/\b(mascara capilar|masc(ara)? (de )?(hidratacao|tratamento|nutri|matizadora|liso|cacho|combate|ultimate|metal|glow|soul|retoque|revitalizante|condicionante))|\b(loreal|wella|lola|inoar|haskell|truss|kerastase|joico|brae|salon line|siage|lowell|cadivel|cadiveu|essendy|magic beauty|amend|sebastian|kerasys|beudose)\b.*\bmasc/, ['mascara-capilar', 'cabelo']],
  [/\b(leave.?in|finalizador|creme de pentear|ativador de cachos|spray fixador capilar|mousse capilar|gelatina capilar|protetor termico|pomada capilar|edge fixer|hair spray|fluido (reparador|antiumidade|restaurador|termoativado))\b/, ['finalizadores', 'cabelo']],
  [/\b(ampola|ampoule|tratamento capilar|cronograma|tonico (capilar|estimulante)|reconstrucao|botox capilar|selagem)\b/, ['tratamento-capilar', 'cabelo']],
  [/\b(presilha|piranha|elastico|tiara|prendedor|scrunchie|xuxinha|liguinha|bico de pato|escova de cabelo|escova javali|escova raquete|babyliss|pente|touca)\b/, ['acessorios-de-cabelo', 'cabelo']],
  [/\b(esmalte|base (para|de) unhas?|base fortalecedora|top coat|removedor de esmalte|oleo de cuticula|reforco unha)\b/, ['esmaltes-e-cuidados', 'unhas']],
  [/\b(unhas? posticas?)\b/, ['unhas-posticas', 'acessorios-para-unhas', 'unhas']],
  [/\b(lixa|alicate|cola de unha|cortador de unha|kit manicure)\b/, ['acessorios-para-unhas', 'unhas']],
  [/\b(pincel|pinceis)\b/, ['pinceis', 'acessorios']],
  [/\b(esponja|aplicadora?|puff|beauty blender)\b/, ['esponjas-e-aplicadores', 'acessorios']],
  [/\b(necessaire|frasqueira|porta maquiagem)\b/, ['necessaires-e-bolsas', 'acessorios'], { nao: /perfume/ }],
  [/\b(protetor solar|protetor facial|filtro solar|sun cream|uva\/uvb)\b/, ['protetor-solar', 'skincare']],
  [/\b(demaquilante|micelar|sabonete (liquido )?facial|sab liq|antiacne|gel de limpeza|espuma de limpeza|mousse (de )?limpeza|lenco (demaquilante|umidecido|facial))\b/, ['limpeza-e-demaquilantes', 'skincare']],
  [/\b(tonico facial|agua termal)\b/, ['tonicos-faciais', 'skincare']],
  [/\b(mascara facial|peel.?off|sheet mask|esfoliante facial|argila|peeling)\b/, ['cuidados-faciais', 'skincare']],
  [/\b(hidratante facial|creme facial|gel creme facial|gel facial)\b/, ['hidratantes', 'skincare']],
  [/\b(serum facial|serum|acido hialuronico|niacinamida|glicolico|glycolic)\b/, ['serum', 'skincare'], { naoSe: CABELO, salvo: /facial|vitamina c|hialuronico|glicolico|glycolic|principia|dermachem|creamy|loreal serum/ }],
  [/\b(hidratante corporal|locao corporal|oleo corporal|creme corporal|manteiga corporal|esfoliante corporal|creme para as maos|desodorante)\b/, ['cuidados-corporais', 'corpo']],
  [/\bbody splash\b/, ['body-splash', 'cuidados-corporais', 'corpo']],
  [/\bprimer\b/, ['primer', 'maquiagem']],
  [/\b(corretivo|concealer)\b/, ['corretivo', 'rosto', 'maquiagem']],
  [/\b(bruma|fixador de maquiagem|fixador e selador|sealer|spray fixador|fixa maquiagem|setting spray|blindagem retoque|stay fix)\b/, ['preparacao', 'rosto', 'maquiagem'], { nao: /cola|glitter/ }],
  [/\b(bb cream|skin tint|base (liq|liquida|matte|mousse|fluida|stick|bastao|hidratante|efeito|air|confort|fix|vegana|tracta|alta))|^(promocao \d+% )?base\b|\bvult base\b|\bbase boca rosa\b/, ['base', 'rosto', 'maquiagem'], { nao: /unha|bumbum|fortalecedora/ }],
  [/\b(po (translucido|compacto|solto|facial|banana|matte|de arroz)|powder|po\b)/, ['pos', 'rosto', 'maquiagem'], { nao: /esponja|puff|pincel/ }],
  [/\bblush\b(?!.*\bbatom\b)/, ['rosto', 'maquiagem']],
  [/\b(sombras?|eyeshadow)\b/, ['sombras', 'olhos', 'maquiagem']],
  [/\b(mascara (para|de) cilios|mascara cilios|mascara.*cilios|rimel|lash ?up|lashes|wave lash|drama lash|masc volume|mascara alongadora|mascara volume)\b/, ['mascara-de-cilios', 'olhos', 'maquiagem']],
  [/\b(cilios|cilio)\b/, ['cilios-posticos', 'olhos', 'maquiagem']],
  [/\b(sobrancelha|eyebrow|brow|henna)\b/, ['sobrancelhas', 'olhos', 'maquiagem'], { nao: /razor|navalha/ }],
  [/\b(delineador|deliniadora|eyeliner|eyepencil|lapis de olho|kajal|caneta delineadora|cat eyes)\b/, ['delineador', 'olhos', 'maquiagem']],
  [/\b(batom|gloss|goss|lip ?gloss|lip ?tint|lip ?oil|lip ?stick|labial|labios|lips|balm|tint|brilho labial|lapiseira)\b/, ['batom-e-gloss', 'labios', 'maquiagem'], { nao: /hair butter|bio-oil/ }],
  [/\b(contorno|iluminador|bronzer|highlighter)\b/, ['rosto', 'maquiagem']],
  [/\b(paleta|palette)\b/, ['paletas', 'maquiagem']],
  [/\b(navalha|razor|algodao|espelho)\b/, ['acessorios']],
];
// sugere a categoria pelo nome; null quando o nome não diz ou quando já está certa. cats = categorias que a loja tem
export function categoriaPeloNome(nome, atual = '', cats = []) {
  const n = nzN(nome), tem = new Set(cats.map(c => c.h || c)), ehPerf = PERFS.includes(atual);
  for (const [rx, alvos, o = {}] of REGRAS_NOME) {
    if (!rx.test(n) || (o.nao && o.nao.test(n))) continue;
    if (ehPerf && !o.perf) {
      // perfume só sai da perfumaria se o nome disser claramente que é outra coisa
      if (!/\b(batom|gloss|base|corretivo|shampoo|condicionador|esmalte|sombra|cilios|delineador|mascara capilar)\b/.test(n)) return null;
    }
    if (o.perf && ehPerf) return null; // já é perfume: não mexe na linha (grife/árabe/nicho) escolhida
    if (o.naoSe && o.naoSe.includes(atual) && !(o.salvo && o.salvo.test(n))) return null;
    const g = alvos.find(x => tem.has(x));
    if (!g || g === atual) return null;
    // não troca uma subcategoria certa pela categoria-mãe dela
    const pai = (cats.find(c => (c.h || c) === atual) || {}).pai;
    if (pai && pai === g) return null;
    return g;
  }
  return null;
}
