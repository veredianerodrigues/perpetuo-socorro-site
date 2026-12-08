# Paróquia Perpétuo Socorro

Sistema visual do site da Paróquia Nossa Senhora do Perpétuo Socorro (Cascavel, PR), em perpetuosocorroneva.com.br. Nasce do brasão do Jubileu de Ouro (1976–2026): azul profundo como cor primária, dourado como destaque, fundo creme. É uma single page com três blocos: cabeçalho, slider de banners e feed do Instagram.

## Princípios

- **Sóbrio e acolhedor.** O azul sustenta a página; o dourado aparece pouco e marca o que importa (sobretítulos, filetes, o slide ativo).
- **Legível para todas as idades.** Corpo de 17px, contraste mínimo de 4,5:1, alvos de toque com 44px ou mais.
- **O conteúdo da paróquia é o protagonista.** Banners e fotos do Instagram trazem a cor; a interface fica neutra ao redor deles.

## Conteúdo e tom

- Português do Brasil, tratamento por "você", frases curtas.
- Convites diretos: "Venha participar", "Veja os horários", "Siga no Instagram".
- Datas por extenso ("7 de dezembro"), horários no formato 19h ou 19h30.
- Nomes litúrgicos com inicial maiúscula (Missa, Adoração, Crisma). Sem emoji na interface.
- Sobretítulos em maiúsculas curtas: JUBILEU DE OURO, HORÁRIOS, INSTAGRAM.

## Fundamentos visuais

**Cor.** `creme-50` é o fundo da página; `branco` é a superfície dos cartões. `azul-700` (alias `primaria`) é o cabeçalho, os títulos e o botão primário, com hover em `azul-500`. `azul-900` fecha a página no rodapé. O dourado tem três tons com papéis fixos:

| Token | Onde | Regra |
|---|---|---|
| `ouro-500` | Sobre `azul-700`/`azul-900`: texto, filetes, ícones | Nunca como texto sobre creme ou branco (2,7:1) |
| `ouro-300` | Realce sobre azul: indicador ativo do slider, foco | Só sobre fundo azul |
| `ouro-700` | Texto dourado sobre fundo claro: sobretítulos, datas | 5,8:1 sobre `creme-50` |

Gradiente dourado imitando metal (como no brasão) fica só na logo, nunca em fundos ou botões.

**Tipografia.** `--font-display` (Cinzel, Google Fonts) ecoa as capitulares romanas do brasão e vai só em títulos (`hero`, `display`, `titulo-1`, `titulo-2`). Os títulos são grandes e o texto ao redor é pequeno e discreto: o contraste de tamanho é o que dá elegância. `hero` (64px) aparece uma vez, na abertura. Todo o resto usa `--font-sans` (Source Sans 3, Google Fonts). Carregar as duas pelo Google Fonts com `display=swap`: Cinzel 500 e 600; Source Sans 3 400 e 600.

**Espaço e forma.** Escala de 4 a 64px (`espaco-1` a `espaco-6`); `espaco-6` separa as seções. Cantos generosos e macios: `raio-lg` nos cartões, `raio-xl` nos banners e painéis grandes, `raio-md` só em elementos pequenos. `raio-arco` é o motivo da marca: o topo em meia-volta das janelas e do escudo, usado nas pílulas (navegação, botões principais, etiquetas) e nos indicadores. Sombra só `sombra-cartao`. Muito respiro: uma ideia por seção, cercada de `espaco-6`.

**Foco.** Anel de 2px em `foco` (azul-700) com afastamento de 2px em fundo claro; em fundo azul, `ouro-300`.

## Padrões

- **Navegação em pílula.** Os links do cabeçalho ficam dentro de uma pílula (`raio-arco`) de fundo `azul-900`, com padding `espaco-1`. Cada link é uma pílula interna em `botao`, cor `creme-50`; o link ativo tem fundo `ouro-500` e texto `azul-900` (8:1). À direita, fora da pílula, um botão de ação ("Horários") em pílula `ouro-500` com texto `azul-900`.
- **Abertura de seção.** Sobretítulo em `sobretitulo` cor `ouro-700`, logo abaixo o título em `titulo-1` (ou `display`), os dois centralizados, com uma linha de apoio em `corpo` cor `texto-suave` de no máximo 60 caracteres por linha.
- **Botão principal.** Pílula (`raio-arco`) `azul-700` com texto `creme-50` em `botao`, altura mínima 44px, padding horizontal `espaco-4`; hover `azul-500`. Secundário: mesma pílula com borda 1px `azul-700` e fundo transparente.
- **Etiqueta de informação.** Pílula pequena em `branco` com borda `borda`, texto `pequeno` cor `tinta`, e um destaque à direita em pílula `azul-100` ("Missa · 19h", "Confissões · Sáb"). Serve para horários e avisos rápidos sobre fotos e banners.

Fica de fora, mesmo sendo tendência: vidro fosco, degradês de névoa e transparências sobre foto. Brigam com o azul e o ouro do brasão e prejudicam a leitura.

## Aplicação na single page

- **Cabeçalho:** fundo `azul-700`, em duas faixas. No topo, uma barra fina com o nome da paróquia em `sobretitulo` cor `creme-50`, separada por um filete de 1px `azul-500`. Abaixo, só a logo à esquerda, sem fundo (altura 56px no desktop, 44px no mobile), e os links na navegação em pílula (acima); o nome não se repete ao lado da logo. No mobile, a pílula vira um menu aberto por um botão em pílula.
- **Abertura:** título `hero` (mobile: `display`) e uma linha de apoio, acima do slider, sobre `creme-50`.
- **Slider:** banners com `raio-xl`, proporção fixa; setas em círculo `azul-700` com ícone `creme-50`; indicadores em pílula (`raio-arco`), o ativo em `ouro-500` sobre fundo escuro ou `azul-700` sobre fundo claro.
- **Feed do Instagram:** abertura de seção (sobretítulo INSTAGRAM, título `titulo-1`); grid de 2/3/4 colunas com gap `espaco-2`/`espaco-4`, cartões `branco` com `raio-lg` e `sombra-cartao`; ícone de vídeo/carrossel em `branco` sobre um círculo `azul-900` a 70%; botão secundário "Ver no Instagram" no fim.
- **Rodapé:** `azul-900`, texto `creme-50`, links `ouro-300`.

## Iconografia

Ícones de traço (Lucide ou equivalente), 1,5–2px, 20–24px, na cor do texto ao redor. Sem ícones preenchidos ou coloridos. A cruz do brasão não vira ícone de interface.

## Logo

O brasão do Jubileu de Ouro está em **Logos**. Aplique-o sempre **sem fundo**: nada de caixa, círculo ou moldura branca atrás, nem sobre o azul do cabeçalho. Use a versão com fundo transparente (PNG ou SVG). Não recolorir, não recortar e não usar abaixo de 40px de largura (o texto deixa de ser legível; nesse caso, use só o nome em `--font-display`).
