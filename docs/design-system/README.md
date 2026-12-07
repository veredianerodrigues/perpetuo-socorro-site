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

**Tipografia.** `--font-display` (Cinzel, Google Fonts) ecoa as capitulares romanas do brasão e vai só em títulos (`display`, `titulo-1`, `titulo-2`). Todo o resto usa `--font-sans` (Source Sans 3, Google Fonts). Carregar as duas pelo Google Fonts com `display=swap`: Cinzel 500 e 600; Source Sans 3 400 e 600.

**Espaço e forma.** Escala de 4 a 64px (`espaco-1` a `espaco-6`); `espaco-6` separa as seções. Cantos discretos: `raio-md` em botões e cartões, `raio-lg` nos banners. `raio-arco` é o motivo da marca: o topo em meia-volta das janelas e do escudo, usado em indicadores e em molduras de destaque. Sombra só `sombra-cartao`.

**Foco.** Anel de 2px em `foco` (azul-700) com afastamento de 2px em fundo claro; em fundo azul, `ouro-300`.

## Aplicação na single page

- **Cabeçalho:** fundo `azul-700`, logo à esquerda (altura 56px no desktop, 44px no mobile), nome em `--font-display` cor `creme-50`, links em `botao` cor `creme-50` com sublinhado `ouro-500` no hover.
- **Slider:** banners com `raio-lg`, proporção fixa; setas em círculo `azul-700` com ícone `creme-50`; indicadores em pílula (`raio-arco`), o ativo em `ouro-500` sobre fundo escuro ou `azul-700` sobre fundo claro.
- **Feed do Instagram:** sobretítulo INSTAGRAM em `ouro-700`, título `titulo-2`; grid de 2/3/4 colunas com gap `espaco-2`/`espaco-4`, cartões `branco` com `raio-md` e `sombra-cartao`; ícone de vídeo/carrossel em `branco` sobre um círculo `azul-900` a 70%.
- **Rodapé:** `azul-900`, texto `creme-50`, links `ouro-300`.

## Iconografia

Ícones de traço (Lucide ou equivalente), 1,5–2px, 20–24px, na cor do texto ao redor. Sem ícones preenchidos ou coloridos. A cruz do brasão não vira ícone de interface.

## Logo

O brasão do Jubileu de Ouro está em **Logos**. Use-o sobre `creme-50` ou `branco`; sobre azul, só com uma área clara ao redor. Não recolorir, não recortar e não usar abaixo de 40px de largura (o texto deixa de ser legível; nesse caso, use só o nome em `--font-display`).
