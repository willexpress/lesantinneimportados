// Prompts do gerador. Edite aqui para mudar o estilo das imagens.
// {PERFUME} é trocado por "Marca Nome Versão"; {NOTAS} pelas 3 notas escolhidas.

export const TAMANHOS = {
  original: '1024x1280',
  caixa: '1024x1280',
  aquarela: '1024x1280',
  notas: '2304x768',
  sensory_campaign: process.env.TAMANHO_CAMPANHA || '1024x1280',
  caixa_sozinha: process.env.TAMANHO_CAIXA || '1024x1280',
};

export const IDENTIFICAR = `You are a perfume expert helping a Brazilian perfume shop catalog a product.
Look at the attached photo of a perfume. {DICA}
Identify the exact product, then use web search to confirm it on reliable sources
(the brand's official site first, then well-known perfumeries and fragrance databases).
Find its OFFICIAL fragrance notes (top, heart, base).

Pick exactly three notes for illustration: preferably one from top, one from heart, one from base,
choosing notes that are easy to show as a real ingredient photo (fruits, flowers, spices, woods, resins, leaves).

Answer ONLY with one JSON object, no text before or after, in this shape:
{
  "marca": "", "nome": "", "versao": "", "concentracao": "", "volume_ml": null,
  "confianca": 0.0,
  "foto_mostra_caixa": false,
  "familia": "citrico|amadeirado|gourmand|floral|aquatico|oriental|outro",
  "frasco_descricao": "short English description of bottle shape, cap, colors, label",
  "caixa_descricao": "short English description of the retail box if visible, else empty",
  "notas": { "topo": [], "coracao": [], "fundo": [] },
  "escolhidas": [
    { "pt": "nome da nota em português", "en": "note name in English", "camada": "topo|coracao|fundo", "tipo": "fruta|flor|especiaria|madeira|resina|folha|outro" }
  ],
  "fontes": ["url"],
  "alertas": ["anything the shop owner must check, in Portuguese"]
}
Rules: "confianca" is your certainty (0 to 1) that the product and version are right.
Never invent notes: if you cannot confirm them, leave the lists empty and add an alert.
Write note names in Portuguese in "notas" and "pt"; "en" in English.`;

const COMUM = `Never stretch, flatten, deform or redesign the perfume bottle. Preserve the exact silhouette,
height-to-width ratio, cap shape, colors, materials, logos and typography of the real product.
Do not invent any printed text. No watermarks, no prices, no advertising text, no decants, no sample vials.`;

export const PROMPTS = {
  original: `Create a premium ultra-realistic e-commerce product photograph of {PERFUME},
using the uploaded photograph as the definitive visual reference.
Show ONLY the authentic original perfume bottle. If the photo shows a retail box or other objects, remove them.
Enhance resolution, sharpness, textures and lighting while preserving the exact product identity.
${COMUM}
The bottle faces the camera directly, centered, filling about 85 to 90 percent of the image height.
Pure white seamless studio background, soft professional lighting, subtle natural contact shadow.
Vertical 4:5 composition.`,

  caixa: `Create a premium photorealistic e-commerce product photograph of {PERFUME}
together with its authentic original retail box, using the uploaded photographs as the definitive source of truth.
The first reference image shows the bottle. If a second reference image is provided, it shows the real retail box
(alone or next to the bottle): copy that box exactly, with the same colors, artwork, logo, text placement and proportions.
Place the bottle on the left and the retail box on the right, both directly facing the camera,
the front panel of the box fully visible, straight and parallel to the camera.
If the reference shows the box at an angle, rebuild the frontal view without changing its real design.
Never invent a different box design. ${COMUM}
Pure white seamless studio background, soft professional lighting, subtle natural contact shadows.
Both products fully visible, together filling about 85 to 90 percent of the image height, balanced, little empty space.
Vertical 4:5 composition.`,

  aquarela: `Create a realistic editorial photograph of a traditional hand-painted watercolor concept illustration
of {PERFUME} on a large white textured paper sheet, placed diagonally on a brushed stainless steel
perfumery laboratory workbench. Wide overhead three-quarter view showing the whole sheet and much of the lab:
the paper fills about 55 to 65 percent of the image.
Around the sheet: a digital precision scale, glass beakers, glass pipettes, fragrance testing strips,
stainless steel tweezers, metal spatulas, small glass containers with clear and amber liquids.
On the paper, paint the authentic bottle (use the uploaded photo for its shape, colors and proportions)
as a GENUINE hand-painted watercolor: visible brushstrokes, irregular ink contours, pigment blooms,
paper texture, loose pencil construction lines, graphite shading, simplified painted reflections.
No photorealistic glass on the paper, no 3D render look, no pasted photo.
Around the bottle paint watercolor botanical illustrations of these notes: {NOTAS},
each labelled in elegant handwritten Portuguese. At the top of the paper write the brand and the perfume name
in refined artistic lettering, spelled exactly: {NOME_EXATO}.
Delicate construction lines and arrows, no invented measurements.
The lab stays photorealistic; everything on the paper looks hand-painted. Natural warm light. Vertical 4:5 composition.
No decants, no watermarks, no advertising text.`,

  notas: `Create a stunning ultra-wide fragrance ingredient photography triptych:
exactly three equally sized square photographic panels side by side, touching each other with no gaps or borders.
Panel 1 (left): {N1}. Panel 2 (middle): {N2}. Panel 3 (right): {N3}.
Ultra-realistic premium macro photography, vibrant natural colors, rich organic textures, beautiful lighting.
Fruits: fresh, cut surfaces, juice. Flowers: close-up petals and botanical detail.
Spices, woods, leaves and resins: authentic natural textures.
No drawings, no perfume bottles, no text, no labels, no borders, no white space. Landscape 3:1.`,

  caixa_sozinha: `Create a premium photorealistic e-commerce packshot of ONLY the authentic original retail box of {PERFUME},
using the uploaded photographs as the definitive source of truth. The last reference image shows the real box: copy it exactly,
with the same colors, artwork, logo, typography, text placement, finish and proportions. Never invent a different box design.
Show the box alone: NO perfume bottle, no cap, no other objects, no hands, no props.
The box stands upright and faces the camera directly, front panel fully visible, straight and parallel to the camera
(if the reference shows the box at an angle, rebuild the frontal view without changing its real design).
Centered, the box fills about 85 to 90 percent of the image height, fully visible, nothing cut off.
Pure white seamless background (#FFFFFF), soft even studio lighting, only a very subtle contact shadow under the box,
so the background can be removed cleanly. No reflections on the floor, no gradients, no text added, no watermarks.
Do not stretch, flatten or deform the box. Vertical 4:5 composition.`,

  sensory_campaign: `Create an ultra-photorealistic luxury fragrance advertising campaign featuring the exact original perfume bottle
of {PERFUME} from the provided reference image, surrounded by its three verified main fragrance notes: {M1}, {M2}, and {M3}.
Reference bottle: {FRASCO}

The perfume bottle must remain the central hero of the composition. Faithfully preserve its original geometry, proportions,
cap, materials, colors, branding, typography and packaging details. ${COMUM}

Artistically arrange the fragrance ingredients around and behind the bottle, and where appropriate partly in front of it,
never hiding the label or logo. Create a rich and immersive sensory composition. Use realistic botanical elements,
natural textures, fresh ingredients and sophisticated visual storytelling. Use ONLY these three ingredients as notes:
do not add any other fragrance ingredient.

Create a custom background and color palette inspired by this perfume's identity, the colors of its bottle and its
olfactory profile. {ESTILO} Use premium commercial studio photography, cinematic lighting, realistic shadows,
elegant reflections, exceptional material accuracy, macro-level details and refined contrast.
Compose an original scene for this specific perfume, not a generic template.

The image should look like an authentic international luxury fragrance advertising campaign, not an AI-generated illustration.
Vertical 4:5 composition, visually rich, sophisticated, high-end editorial product photography, without clutter.
The bottle is centered and occupies approximately 75-85% of the image height while remaining fully visible.

No additional text, no captions, no note names, no watermarks, no price tags, no seals, no decants, no packaging box,
no humans, no hands, no distorted bottle, no incorrect logos, no artificial CGI appearance, no drawing or painting look,
no artificial floating elements, no exaggerated composition, no unverified fragrance ingredients.`,

  validar: `You are checking an AI-generated product image for a perfume shop. Image 1 is the shop's real photo of {PERFUME}.
Image 2 is the generated "{TIPO}" image. Check: same product and version; bottle not stretched or deformed;
product facing the camera; box design matches the real one (if shown); names spelled correctly;
watercolor really looks hand-painted (if aquarela); nothing important cut off; no decants or duplicate items.
If the type is "sensory_campaign": it must look like a real photograph (not a drawing), with no text of any kind,
no retail box, no people or hands, the bottle centered and about 75-85% of the image height, and only the expected ingredients.
If the type is "caixa_sozinha": only the retail box (no bottle), facing the camera, on a plain white background, design matching the real box.
Answer ONLY with JSON: {"ok": true|false, "problemas": ["em português, curto"]}`,
};

// clima da foto de campanha conforme a família olfativa
const ESTILOS = {
  citrico: 'Citrus mood: fresh bright lighting, vibrant colors, juicy cut fruits.',
  amadeirado: 'Woody mood: natural wood, earthy tones, sophisticated low-key lighting.',
  gourmand: 'Gourmand mood: creamy textures and warm tones, showing only the gourmand ingredients that are real notes of this fragrance.',
  floral: 'Floral mood: natural fresh flowers, detailed petals, delicate soft lighting.',
  aquatico: 'Aquatic mood: transparency, liquid reflections, water droplets and a feeling of freshness.',
  oriental: 'Oriental and amber mood: dramatic lighting, deep intense tones, luxurious atmosphere.',
};

export function preencher(texto, info = {}, extra = {}) {
  const perfume = [info.marca, info.nome, info.versao, info.concentracao].filter(Boolean).join(' ').trim() || 'the perfume';
  const esc = (info.escolhidas || []).slice(0, 3);
  const nota = n => n ? `${n.en} (${n.pt})` : 'a representative fragrance ingredient';
  return texto
    .replaceAll('{PERFUME}', perfume)
    .replaceAll('{NOME_EXATO}', [info.marca, info.nome].filter(Boolean).join(' — ') || perfume)
    .replaceAll('{NOTAS}', esc.map(n => `${n.en} labelled "${n.pt}"`).join(', ') || 'three of its official notes')
    .replaceAll('{N1}', nota(esc[0])).replaceAll('{N2}', nota(esc[1])).replaceAll('{N3}', nota(esc[2]))
    .replaceAll('{M1}', esc[0]?.en || 'its first main note').replaceAll('{M2}', esc[1]?.en || 'its second main note').replaceAll('{M3}', esc[2]?.en || 'its third main note')
    .replaceAll('{FRASCO}', info.frasco_descricao || 'use the uploaded photo as the only reference.')
    .replaceAll('{ESTILO}', ESTILOS[info.familia] || 'Adapt the lighting and atmosphere to the fragrance family suggested by these notes.')
    .replaceAll('{TIPO}', extra.tipo || '')
    .replaceAll('{DICA}', extra.dica || '');
}

/* ===================== MAQUIAGEM ===================== */
// Maquiagem não tem notas: as imagens usam o tipo do produto, a cor/tom e o tema da coleção.
// {PRODUTO} = "Marca Nome (cor)"; {TEMA} = tema/coleção; {EMBALAGEM} = descrição da embalagem; {CORES} = paleta.

export const TAMANHOS_MAQ = {
  original: '1024x1280',
  caixa: '1024x1280',
  desenho: '1024x1280',
  criativa: '1024x1280',
  recorte: '1024x1280',
  ocasioes: '2304x768',
  comousar: '2304x768',
};

export const IDENTIFICAR_MAQ = `You are a makeup and cosmetics expert helping a Brazilian beauty shop catalog a product.
Look at the attached photo. {DICA}
Identify the exact product (brand, product line, product name, shade/color), then use web search to confirm it on reliable
sources (the brand's official site first, then well-known beauty retailers). Also find out if it belongs to a themed collection
or collaboration (for example a movie, series, season or artist collection) and what that theme looks like.

Answer ONLY with one JSON object, no text before or after, in this shape:
{
  "marca": "", "nome": "", "cor": "shade or color name as the brand writes it, else empty",
  "categoria": "batom|gloss|base|corretivo|po|blush|iluminador|bronzer|sombra|paleta|delineador|mascara|sobrancelha|primer|fixador|skincare|pincel|acessorio|outro",
  "confianca": 0.0,
  "foto_mostra_caixa": false,
  "tema": "short description in Portuguese of the product's theme/collection and mood, e.g. 'Coleção Bridgerton: era regencial, flores, pérolas e tons pastel'. If none, describe the mood of the packaging",
  "tema_en": "the same theme in English, with concrete visual elements to use in a photo",
  "cores": ["#hex", "#hex", "#hex"],
  "embalagem_descricao": "short English description of the packaging: shape, cap, materials, colors, logo, charms or details",
  "caixa_descricao": "short English description of the retail box if visible, else empty",
  "textura": "short English description of the formula/texture and finish (e.g. glossy pearly liquid, matte powder)",
  "titulo_comercial": "short commercial title in Brazilian Portuguese, max 6 words, no claims, no prices, e.g. 'Brilho perolado que encanta'",
  "beneficios": [{"texto": "benefit in Brazilian Portuguese, 2 to 5 words", "icone": "one of: gota|brilho|relogio|folha|escudo|coracao|sol|pincel|olho|labios|pena|camadas|cristal|coelho|check|textura|perola|vegano|mao|frasco", "fonte": "url where it is stated"}],
  "demonstracao": "labios|pele|bochechas|iluminador|olhos|cabelo|skincare|uso",
  "ocasioes": [{"pt": "short occasion name in Brazilian Portuguese, e.g. 'Dia a dia no trabalho'", "en": "concrete English description of a still-life scene for that occasion, e.g. 'a tidy office desk with a laptop, coffee cup and planner, morning light'"}],
  "como_usar": [{"pt": "short step in Brazilian Portuguese, max 12 words, e.g. 'Comece com a pele limpa e hidratada.'", "en": "English description of what the woman is doing in this step"}],
  "ocasioes_texto": "one sentence in Brazilian Portuguese saying when this product fits best, without claims, e.g. 'Vai do dia a dia ao jantar: um toque de brilho que cabe na bolsa.'",
  "fontes": ["url"],
  "alertas": ["anything the shop owner must check, in Portuguese"]
}
Rules: "confianca" is your certainty (0 to 1) that the product and shade are right. Never invent a collaboration or theme:
if you cannot confirm one, describe only what is visible on the packaging.
"beneficios": 3 to 5 REAL benefits or characteristics confirmed by the brand's official page or a reliable retailer (finish, duration,
texture, vegan/cruelty-free if officially stated, packaging details, etc.). Never invent ingredients, actives, certifications,
percentages or clinical/dermatological results. If you can confirm fewer than 3, return only what you confirmed and add an alert.
"como_usar": exactly 3 steps to apply this product, the way the brand recommends: step 1 = bare, clean face before applying (preparation), step 2 = applying the product, step 3 = finishing / final look. Use the brand's instructions when available; never claim treatment results.
"ocasioes": exactly 3 different real-life occasions that fit this product type, shade and theme (day, night, special moment...).
"demonstracao": how to demonstrate it: lips (gloss, lipstick), skin (foundation, concealer, powder), cheeks (blush, contour),
iluminador (highlighter), olhos (mascara, eyeshadow, eyeliner, brows), cabelo (hair products), skincare, or uso (accessories/tools: show how it is used).`;

const COMUM_M = `Never stretch, flatten, deform or redesign the product. Preserve the exact shape, proportions, cap, materials,
colors, charms, logos and typography of the real packaging from the reference photo. Do not invent any printed text,
do not change the brand name. No watermarks, no prices, no advertising text, no people, no hands, no faces.`;

export const CRIATIVAS = [
  'An editorial still life inspired by the product theme: props, fabrics, flowers or objects that tell the story of its collection, arranged around the product.',
  'An elegant flat lay seen from above on a styled surface, with a smear and swatch of the product formula in its real color and small objects inspired by its theme.',
  'A dramatic luxury studio scene with sculpted colored light and soft shadows in the product palette, glossy reflections and a refined pedestal.',
  'A dressing-table scene in soft daylight with a mirror, delicate reflections and a few elements of its theme, softly out of focus behind the product.',
  'A close macro composition with the product next to a generous texture swatch of its formula, showing finish, shimmer or pigment in detail.',
  'A festive gift scene with satin ribbons, wrapping and sparkles in the product palette, the product as the clear hero.',
];

export const RECORTES = [
  'front view, facing the camera directly',
  'three-quarter view, turned about 30 degrees to show depth',
  'opened: show the product with its cap or lid removed and placed next to it, revealing the applicator, pan or bullet (if it has none, use a slightly elevated front view)',
  'side view in profile',
];

export const PROMPTS_MAQ = {
  original: `Create a premium ultra-realistic e-commerce product photograph of the makeup product {PRODUTO},
using the uploaded photograph as the definitive visual reference. Reference packaging: {EMBALAGEM}
Show ONLY the product itself. If the photo shows a box, hands or other objects, remove them.
Enhance resolution, sharpness, textures and lighting while preserving the exact product identity. ${COMUM_M}
The product faces the camera, centered, filling about 80 to 88 percent of the image height.
Pure white seamless studio background (#FFFFFF), soft professional lighting, very subtle natural contact shadow. Vertical 4:5 composition.`,

  caixa: `Create a premium photorealistic e-commerce packshot of ONLY the authentic original retail box of the makeup product {PRODUTO}.
Show only the box: do not show the product itself outside the box, no other objects, no props.
Use the uploaded photographs as the definitive source of truth. If a reference image of the real retail box is provided, copy that box exactly,
with the same colors, artwork, logo, text placement and proportions. If the box appears tilted, lying on its side, rotated or photographed at an angle
in the reference, straighten it: stand the box upright, front panel facing the camera, perfectly centered horizontally and vertically.
Never invent a different box design and never invent text. ${COMUM_M}
Pure white seamless studio background, soft professional lighting, subtle natural contact shadow.
The box fully visible and centered, filling about 80 percent of the image height. Vertical 4:5 composition.`,

  desenho: `Create a realistic editorial photograph of a traditional hand-painted watercolor and pencil concept illustration
of the makeup product {PRODUTO} on a large white textured paper sheet, placed diagonally on a makeup artist's work table.
Wide overhead three-quarter view showing the whole sheet: the paper fills about 55 to 65 percent of the image.
Around the sheet: clean makeup brushes, a palette knife, a few color swatches on a small mixing palette in the product's shade,
cotton pads and a small mirror (all real, photographed). On the paper, paint the authentic product (use the uploaded photo for its
shape, colors and proportions) as a GENUINE hand-painted watercolor: visible brushstrokes, irregular ink contours, pigment blooms,
paper texture, loose pencil construction lines. Next to it, paint loose swatches of its color and small decorative elements of its theme:
{TEMA}. At the top of the paper write the brand and product name in refined artistic lettering, spelled exactly: {NOME_EXATO}.
No other words. The table stays photorealistic; everything on the paper looks hand-painted. Natural warm light. Vertical 4:5 composition.
No watermarks, no prices, no people, no hands.`,

  criativa: `Create an ultra-photorealistic luxury beauty advertising photograph featuring the exact makeup product {PRODUTO}
from the provided reference image as the central hero. Reference packaging: {EMBALAGEM}
Theme of the product, to inspire the scene: {TEMA}. Color palette inspired by the product: {CORES}. Formula: {TEXTURA}.
Scene idea: {IDEIA}
${COMUM_M}
Use premium commercial studio photography, cinematic lighting, realistic shadows, exceptional material accuracy and refined contrast.
Compose an original scene for this specific product, not a generic template. The product is fully visible, sharp, its logo and
details readable and never hidden, occupying about 45 to 65 percent of the image height.
It must look like a real international beauty campaign photograph, not an AI illustration. Vertical 4:5 composition.
No text of any kind, no captions, no watermarks, no price tags, no other brands, no extra copies of the product unless it is a swatch.`,

  ocasioes: `Create a stunning ultra-wide lifestyle photography triptych for the makeup product {PRODUTO}
(reference image uploaded; packaging: {EMBALAGEM}). Exactly three equally sized square photographic panels side by side,
touching each other with no gaps or borders. Each panel is a different real-life occasion where this product is used, and the exact
product appears in every panel, faithful to the reference, clearly visible and not deformed:
Panel 1 (left): {OC1}. Panel 2 (middle): {OC2}. Panel 3 (right): {OC3}.
Elegant still-life scenes with natural light and props that tell each occasion, in a palette that harmonizes with {CORES}.
${COMUM_M} No text, no labels, no borders, no white space. Landscape 3:1.`,

  comousar: `Create an ultra-realistic beauty tutorial photography triptych showing HOW TO USE the makeup product {PRODUTO}
(reference image uploaded; packaging: {EMBALAGEM}; formula: {TEXTURA}). Exactly three equally sized square photographic panels side by side,
touching each other with no gaps or borders. The SAME adult woman (same face, hair, skin tone and outfit) appears in all three panels, in a bright,
clean bathroom or vanity setting with soft natural light:
Panel 1 (left): {P1} Her face is clean and bare, without makeup, natural skin texture; she holds the product.
Panel 2 (middle): {P2} She is applying the product exactly where and how it is used, the product clearly visible in her hand.
Panel 3 (right): {P3} The finished, natural-looking result of this product only, with the product visible nearby.
Real skin with visible pores, no heavy retouching, no beauty filter, realistic and attainable result. The product must stay faithful to the reference,
readable and not deformed. This is an illustrative application tutorial, not a treatment before-and-after. No text, no numbers, no arrows,
no labels, no borders, no watermarks. Landscape 3:1.`,

  recorte: `Create a premium ultra-realistic packshot of the makeup product {PRODUTO} for cutting out (background removal),
using the uploaded photograph as the definitive visual reference. Reference packaging: {EMBALAGEM}
Camera: {ANGULO}. ${COMUM_M}
Show ONLY the product (and its own cap if shown opened). No box, no props, no swatches, no reflections on the floor, no shadow.
Pure flat white background (#FFFFFF) everywhere around the product, with a clear gap between the product and the image edges,
so the background can be removed cleanly. Soft even studio lighting, crisp edges, the product fills about 85 percent of the image height.
Portrait 3:4.`,
};

export const VALIDAR_MAQ = `You are checking an AI-generated product image for a makeup shop. Image 1 is the shop's real photo of {PRODUTO}.
Image 2 is the generated "{TIPO}" image. Check: same product and shade; packaging not stretched, deformed or redesigned;
logo and brand name not misspelled; nothing important cut off; no invented text, prices or watermarks; no people or hands.
If the type is "recorte" or "original": plain white background around the product only.
If the type is "caixa": the box design matches the real one.
If the type is "criativa": looks like a real photograph, the product is the clear hero and readable.
Answer ONLY with JSON: {"ok": true|false, "problemas": ["em português, curto"]}`;

export function preencherMaq(texto, info = {}, extra = {}) {
  const prod = [info.marca, info.nome].filter(Boolean).join(' ').trim() || 'the makeup product';
  const produto = info.cor ? `${prod} (shade: ${info.cor})` : prod;
  const v = Number.isInteger(extra.v) ? extra.v : 0;
  return texto
    .replaceAll('{PRODUTO}', produto)
    .replaceAll('{NOME_EXATO}', [info.marca, info.nome].filter(Boolean).join(' — ') || prod)
    .replaceAll('{EMBALAGEM}', info.embalagem_descricao || 'use the uploaded photo as the only reference.')
    .replaceAll('{TEMA}', info.tema_en || info.tema || 'the mood suggested by its packaging colors and details')
    .replaceAll('{CORES}', (info.cores || []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).join(', ') || 'the colors of its packaging and formula')
    .replaceAll('{TEXTURA}', info.textura || 'as seen in the reference photo')
    .replaceAll('{IDEIA}', (extra.ideia || CRIATIVAS[v % CRIATIVAS.length]))
    .replaceAll('{ANGULO}', RECORTES[v % RECORTES.length])
    .replaceAll('{P1}', cu(info, 0)).replaceAll('{P2}', cu(info, 1)).replaceAll('{P3}', cu(info, 2))
    .replaceAll('{OC1}', oc(info, 0)).replaceAll('{OC2}', oc(info, 1)).replaceAll('{OC3}', oc(info, 2))
    .replaceAll('{TIPO}', extra.tipo || '')
    .replaceAll('{DICA}', extra.dica || '');
}

/* ===================== BENEFÍCIOS (4 modelos) ===================== */
// A OpenAI gera SÓ a fotografia, deixando espaço livre. Os textos, ícones e linhas são desenhados depois no painel,
// para a ortografia sair sempre certa e para o dono poder editar sem gerar de novo.
export const FORMATOS_BEN = {
  // formato pedido -> tamanho gerado (mesma proporção; o painel ajusta para o tamanho final sem esticar)
  quadrado: { gera: '1024x1024', final: [1080, 1080], reserva: '1024x1024' },
  '4x5': { gera: '1024x1280', final: [1080, 1350], reserva: '1024x1536' },
  '9x16': { gera: '720x1280', final: [1080, 1920], reserva: '1024x1536' },
};

const DEMOS = {
  labios: 'a natural close-up of lips wearing exactly this product shade and finish, real skin texture, no heavy retouching; the product itself stands beside the lips',
  pele: 'a close-up of real skin on the cheek or jaw with a few soft blended strokes of this product showing coverage and finish, natural skin texture with pores, no beauty filter; the product beside it',
  bochechas: 'a soft three-quarter close-up of a cheek with this blush shade gently applied on the apple of the cheek, natural skin texture; the product beside it',
  iluminador: 'a close-up of a cheekbone catching the light with this highlighter, showing its glow and reflection, natural skin texture; the product beside it',
  olhos: 'a close-up of an eye area showing the product applied (lashes, lid or brow, according to the product), natural skin texture; the product beside it',
  cabelo: 'a close-up of hair strands showing the product finish or application, natural texture; the product beside it',
  skincare: 'a close-up of the product texture as a swatch on clean skin or on a glass surface, showing its consistency, with the product beside it',
  uso: 'the product being used as intended, in a clean demonstration of its function, the product clearly visible',
};

export const PROMPTS_BEN = {
  benefits_icons: `Create an ultra-realistic premium cosmetics advertising photograph of the exact makeup product {PRODUTO}
from the uploaded reference image. Reference packaging: {EMBALAGEM}
The product stands in the center, upright or slightly tilted (max 12 degrees), fully visible and sharp, about 50 to 60 percent of the image height.
Solid or softly graded studio background in a color that matches the packaging identity: {CORES}. Professional studio lighting,
realistic contact shadow and soft reflections. Theme hint for subtle details only: {TEMA}.
IMPORTANT LAYOUT: keep generous EMPTY, CLEAN background areas at the top (about 18 percent of the height) and on the left and right sides
of the product, with no objects there: text and icons will be added later by the designer.
${COMUM_M} No text, no letters, no icons, no labels, no lines, no graphics of any kind. {VARIACAO} {PROPORCAO}`,

  benefits_minimal: `Create a clean, sophisticated, ultra-realistic product photograph of the exact makeup product {PRODUTO}
from the uploaded reference image. Reference packaging: {EMBALAGEM}
The product is centered, fully visible, about 45 to 55 percent of the image height, on a light neutral or pastel surface and background
in a soft tone that harmonizes with {CORES}. Natural diagonal sunlight from a window creating long, elegant, realistic shadows across the surface.
Minimal composition with lots of empty space around the product (especially the top 20 percent and both sides), no props.
${COMUM_M} No text, no letters, no icons, no lines, no graphics. {VARIACAO} {PROPORCAO}`,

  benefits_demonstration: `Create an ultra-realistic beauty photograph demonstrating the makeup product {PRODUTO}
(reference image uploaded; packaging: {EMBALAGEM}; formula: {TEXTURA}).
Show {DEMO}.
The real product must appear in the composition, faithful to the reference, readable and not deformed.
Real, natural skin texture with visible pores, no exaggerated beauty filter, no plastic skin. Shade and finish must match the product.
This is an illustrative demonstration of application and finish ONLY: no before-and-after, no split comparison, no treatment results,
no wrinkle or acne reduction, no clinical claims. Show only a partial face area (lips, eye, cheek) - no full identifiable face.
Keep the top 18 percent of the image and one lower corner calm and uncluttered: text will be added later by the designer.
Professional beauty campaign lighting. No text, no letters, no icons, no graphics, no watermarks. {VARIACAO} {PROPORCAO}`,

  benefits_editorial: `Create a realistic, sophisticated editorial still-life photograph of the exact makeup product {PRODUTO}
(reference image uploaded; packaging: {EMBALAGEM}; formula: {TEXTURA}). The product rests on an elegant surface of natural materials
that suit its mood ({TEMA}): satin, linen, stone or similar. Soft natural window light, organic soft shadows.
If appropriate and the inside is known from the reference, show it opened with its applicator or texture visible next to it,
plus a small, realistic swatch of the formula. The product is near the center, about 40 to 55 percent of the image height.
Minimal composition with calm empty areas on the left and right sides and at the top: handwritten notes will be added later by the designer.
Looks like a real photograph by a professional editorial photographer, not a flyer. No exaggerated artificial lighting.
${COMUM_M} No text, no letters, no arrows, no graphics. {VARIACAO} {PROPORCAO}`,
};

const VARIACOES = [
  'Composition variant A.',
  'Composition variant B: change the camera height and the background tone slightly.',
  'Composition variant C: try a different angle and lighting direction.',
  'Composition variant D: try a different surface and a fresh arrangement.',
];

export function preencherBen(tipo, info = {}, { v = 0, formato = 'quadrado' } = {}) {
  const prop = formato === '9x16' ? 'Vertical 9:16 composition.' : formato === '4x5' ? 'Vertical 4:5 composition.' : 'Square 1:1 composition.';
  return preencherMaq(PROMPTS_BEN[tipo], info, { v })
    .replaceAll('{DEMO}', DEMOS[info.demonstracao] || DEMOS.uso)
    .replaceAll('{VARIACAO}', VARIACOES[v % VARIACOES.length])
    .replaceAll('{PROPORCAO}', prop);
}

export const VALIDAR_BEN = `You are checking an AI-generated photograph for a makeup shop. Image 1 is the real photo of {PRODUTO}.
Image 2 is the generated "{TIPO}" background photo (text will be added later). Check: the same product, not deformed, stretched or redesigned;
logo not misspelled; the image has NO text, letters or graphics; there is free space for text; looks like a real photograph.
If the type is "benefits_demonstration": no before/after, no full identifiable face, natural skin texture.
Answer ONLY with JSON: {"ok": true|false, "problemas": ["em português, curto"]}`;

const OC_PADRAO = ['a bright morning routine at a tidy vanity with a mirror and fresh flowers', 'a glamorous night out: an evening clutch on a dark velvet table with soft city lights', 'a weekend getaway: an open handbag on a sunny cafe table'];
function oc(info, i) { const o = (Array.isArray(info.ocasioes) ? info.ocasioes : [])[i]; return (o && (o.en || o.pt)) || OC_PADRAO[i]; }
const CU_PADRAO = ['Step 1: preparing the skin, clean and moisturized face, before makeup.', 'Step 2: applying the product with fingertips or a brush.', 'Step 3: blending and finishing, final natural look.'];
function cu(info, i) { const o = (Array.isArray(info.como_usar) ? info.como_usar : [])[i]; return (o && (o.en || o.pt)) ? `Step ${i + 1}: ${o.en || o.pt}.` : CU_PADRAO[i]; }
