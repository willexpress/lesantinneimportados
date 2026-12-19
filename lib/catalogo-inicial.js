// Catálogo inicial da loja de maquiagem: 10 produtos lidos de lesantinne.com (o ERP no Lovable).
// As fotos continuam no armazenamento do ERP. Quando a função do Lovable estiver pronta,
// os produtos passam a vir direto de lá.
const SB = 'https://plclramcthvlhxxpotji.supabase.co/storage/v1/object/sign/product-images/';
const FEB = [
  'imported/061dddfa-6204-4d74-91f8-41b9ccda1b6a.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC8wNjFkZGRmYS02MjA0LTRkNzQtOTFmOC00MWI5Y2NkYTFiNmEud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjAsImV4cCI6MjExMjU2MzYyMH0.8-Mv8fNbAm5SBN0rYb8oJ-OxU8zEdCBB1nJlxQOQ_aQ',
  'imported/797498ff-6532-409f-a2de-2bd9319e4e27.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC83OTc0OThmZi02NTMyLTQwOWYtYTJkZS0yYmQ5MzE5ZTRlMjcud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjAsImV4cCI6MjExMjU2MzYyMH0.ObRcxxQ2a3VhgWCrbI4t9IhJriUHSJ-H7sVUDxahgR4',
  'imported/765de68e-78c2-4df1-b229-7a16ed83f088.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC83NjVkZTY4ZS03OGMyLTRkZjEtYjIyOS03YTE2ZWQ4M2YwODgud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjAsImV4cCI6MjExMjU2MzYyMH0.GagYZNh4N8rL9SJYIZiRymPtrS1kLnGYgyjAk4iPcY4',
  'imported/feb74beb-de6f-45ec-b414-969dec894892.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC9mZWI3NGJlYi1kZTZmLTQ1ZWMtYjQxNC05NjlkZWM4OTQ4OTIud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjAsImV4cCI6MjExMjU2MzYyMH0.23IqXZrCy4IFyApBfjKSuytkCy-rYrqqYNqqn9LdRjc',
  'imported/055d1583-ab92-4c39-9e11-a3704b866a89.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC8wNTVkMTU4My1hYjkyLTRjMzktOWUxMS1hMzcwNGI4NjZhODkud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjAsImV4cCI6MjExMjU2MzYyMH0.QhsPhg4sD9bFDowQhZvrKKg42ey7tl-5rRY6Rw2p0_M',
  'imported/4740febc-8de2-451a-942b-e98e8807a4f3.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC80NzQwZmViYy04ZGUyLTQ1MWEtOTQyYi1lOThlODgwN2E0ZjMud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjEsImV4cCI6MjExMjU2MzYyMX0.m4-9pT142B0YOw90i9PWhWrM56toMiWW0BebbmwB9i4',
  'imported/89626e00-c4e1-4263-bb73-a8b5752bce1b.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC84OTYyNmUwMC1jNGUxLTQyNjMtYmI3My1hOGI1NzUyYmNlMWIud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjEsImV4cCI6MjExMjU2MzYyMX0.BVWSfYxoqz3r1IDMgnZJS8gw1RcayYfUAoTlZQ20pm4',
  'imported/230212e4-c28a-4f32-bb77-9dab362b8cec.webp?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9pbXBvcnRlZC8yMzAyMTJlNC1jMjhhLTRmMzItYmI3Ny05ZGFiMzYyYjhjZWMud2VicCIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTcyMDM2MjEsImV4cCI6MjExMjU2MzYyMX0.eT8cgiLk_gSPGsCOkQg-GqI0nzxXGedbeYSCHjkDd6s',
].map(u => SB + u);
const FOTO = {
  fran: SB + 'products/web-17d8bcf5-9105-45ed-ae08-5b0d69d4d1e4-c06d7e93-2534-4e05-b91c-ca133c6fa3e2.jpeg?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9wcm9kdWN0cy93ZWItMTdkOGJjZjUtOTEwNS00NWVkLWFlMDgtNWIwZDY5ZDRkMWU0LWMwNmQ3ZTkzLTI1MzQtNGUwNS1iOTFjLWNhMTMzYzZmYTNlMi5qcGVnIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5NDE2NjIwNiwiZXhwIjoyMTA5NTI2MjA2fQ.kRM7T50uj4bAuLACbDxjxyTPSsRL3TAVNr44IEE1d5Y',
  bauny: SB + 'products/web-22b62d38-849e-4a3d-821f-37d969645638-686cc710-7797-4afc-a224-d9755957fd0e.jpeg?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9wcm9kdWN0cy93ZWItMjJiNjJkMzgtODQ5ZS00YTNkLTgyMWYtMzdkOTY5NjQ1NjM4LTY4NmNjNzEwLTc3OTctNGFmYy1hMjI0LWQ5NzU1OTU3ZmQwZS5qcGVnIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5MzU4NjYwNCwiZXhwIjoyMTA4OTQ2NjA0fQ.ivxaXGimuIWHB9jjP5PgN0IWwlKzjMhkKDOQFMcb8Xg',
  ruby: SB + 'products/web-b567b883-87e8-47af-b7dd-3774e7a51dcc-989ec980-403b-44a2-9307-0afb4115ba1f.jpeg?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9wcm9kdWN0cy93ZWItYjU2N2I4ODMtODdlOC00N2FmLWI3ZGQtMzc3NGU3YTUxZGNjLTk4OWVjOTgwLTQwM2ItNDRhMi05MzA3LTBhZmI0MTE1YmExZi5qcGVnIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4OTEzMjM4NiwiZXhwIjoyMTA0NDkyMzg2fQ.LfoXMIKIgyihKoJinIJ636qsbyUoYcDCs0iiLlOkTlQ',
  blush: SB + 'products/web-7663f252-b8a2-454f-86c9-c70dbd96859c-5ede0cfa-40e4-4255-a038-0bf2eabb5b3f.jpeg?token=eyJraWQiOiIzOWY1MzlkYS0wYzNiLTQxZjctOWFhOC0zNWRlZGNlOTE0NmUiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwcm9kdWN0LWltYWdlcy9wcm9kdWN0cy93ZWItNzY2M2YyNTItYjhhMi00NTRmLTg2YzktYzcwZGJkOTY4NTljLTVlZGUwY2ZhLTQwZTQtNDI1NS1hMDM4LTBiZjJlYWJiNWIzZi5qcGVnIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5MzExOTIxMSwiZXhwIjoyMTA4NDc5MjExfQ.K7aHVTMuH33JpIs7jfAK-7FFanbfW-TtIqVaQtDxYJ0',
  banana: 'https://cdn.awsli.com.br/2500x2500/1874/1874530/produto/22621078164b5099d5c.jpg',
  bruma: 'https://cdn.awsli.com.br/600x700/2492/2492933/produto/256273506328dd925c9.jpg',
  cilios: 'https://ecoms1.com/1225/@v3/1647631894669-rubyanjo20.png',
  rose: 'https://cdn.awsli.com.br/800x800/1874/1874530/produto/301070792/9d59e2381a5038215adda6c1f93c0528-qjzo9cjnfc.jpg',
  base: 'https://acdn-us.mitiendanube.com/stores/003/206/551/products/for-make-base-matte-30g-p-1656933971538-11-ce6c6f1cf3a3b8af5e16872704701649-480-0.webp',
};
const um = (k, m, n, g, preco, fr, extra = {}) => ({ k, m, n, c: '#b98b7a', g, s: 'Feminino', t: '', mls: [1], p: [preco], vl: ['Único'], r: '', d: '', q: '', a: [['Maquiagem', 60]], x: [], y: [], z: [], u: {}, v: {}, fr, ...extra });

export default [
  { ...um('corretivo-true-skin-febella', 'Febella', 'Corretivo Alta Cobertura Natural True Skin', 'rosto', 17.5, FEB[0], { fx: FEB.slice(1) }),
    mls: [1, 2, 3, 4, 5, 6], p: [17.5, 17.5, 17.5, 17.5, 17.5, 17.5], vl: ['Cor 01', 'Cor 02', 'Cor 03', 'Cor 04', 'Cor 05', 'Cor 06'], vt: 'cores',
    r: 'Neutraliza tons, camufla manchas e ilumina o rosto.',
    d: 'O corretivo Febella neutraliza tons, camufla manchas, ilumina regiões do rosto e também é um super aliado daquela pele com aspecto de saúde e hidratação.' },
  um('corretivo-stick-cover-fran', 'Fran Ehlke', 'Corretivo Stick Cover', 'rosto', 56.9, FOTO.fran),
  um('contorno-soft-cream-bauny', 'Bauny', 'Contorno Líquido Soft Cream 5g', 'rosto', 39.9, FOTO.bauny),
  um('cera-sobrancelhas-it-girl', 'Ruby Rose', 'Cera de Sobrancelhas It Girl Blow', 'sobrancelhas', 19.9, FOTO.ruby),
  um('po-banana-starglow', 'Phallebeauty', 'Pó Banana StarGlow', 'rosto', 11.9, FOTO.banana),
  um('bruma-matte-phallebeauty', 'Phallebeauty', 'Bruma Matte Fixa, Hidrata e Tonifica', 'preparacao', 12.9, FOTO.bruma),
  um('cilios-8-pares-ra046', 'Ruby Anjo', 'Cílios 8 Pares RA046', 'olhos', 32.9, FOTO.cilios),
  um('po-translucido-rose-vizzela', 'Vizzela', 'Pó Translúcido Rose Powder', 'rosto', 61.9, FOTO.rose),
  um('blush-compacto-cinnamon-vizzela', 'Vizzela', 'Blush Compacto Cinnamon', 'rosto', 47.9, FOTO.blush),
  um('base-liquida-skin-perfect', 'Phallebeauty', 'Base Líquida Skin Perfect 30ml', 'rosto', 14.9, FOTO.base),
  // preços e nomes de cores de exemplo: confira no painel
  um('gloss-bridgerton-bruna-tavares', 'Bruna Tavares', 'Gloss Labial Bridgerton', 'labios', 89.9, '/img/gloss-bridgerton-rosa.webp', { c: '#c98a92', mls: [1, 2], p: [89.9, 89.9], vl: ['Azul perolado', 'Rosa perolado'], vt: 'cores', r: 'Gloss com brilho perolado e chaveiro de flor dourada, da coleção Bridgerton.', d: 'Gloss labial da coleção Bruna Tavares x Bridgerton. Tampa azul com estampa floral e chaveiro com argola e pingente de flor dourada, para levar na bolsa.', fx: ['/img/gloss-bridgerton-azul.webp'], vf: ['/img/gloss-bridgerton-azul.webp', '/img/gloss-bridgerton-rosa.webp'], rc: ['/img/rec-gloss-azul.webp', '/img/rec-gloss-rosa.webp'] }),
  um('base-air-skin-bruna-tavares', 'Bruna Tavares', 'Base Air Skin 2 em 1 Matte Aveludada', 'rosto', 119.9, '/img/base-air-skin.webp', { c: '#a8643a', vt: 'tons', r: 'Base 2 em 1 com acabamento matte aveludado.', d: 'Base Air Skin 2 em 1 da Bruna Tavares, com acabamento matte aveludado.', rc: '/img/rec-base-air-skin.webp' }),
];
