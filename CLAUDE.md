@AGENTS.md

# Site da Paróquia Perpétuo Socorro

Single page (Next.js + Sanity) em perpetuosocorroneva.com.br.

## Design system

Leia `docs/design-system/README.md` antes de criar ou alterar qualquer interface. Ele define cores, tipografia, espaçamento, iconografia, tom de voz e como aplicar no cabeçalho, no slider e no feed do Instagram.

- Fonte da verdade dos valores: `docs/design-system/tokens.json`. `app/tokens.css` é o espelho em CSS; ao mudar um, atualize o outro.
- Use só os tokens. Nada de cores, tamanhos ou raios soltos (`#hex`, `text-[15px]`, `bg-blue-900`, paleta padrão do Tailwind).
- Utilitários disponíveis (definidos em `app/globals.css`):
  - Cores: `bg-azul-700`, `text-ouro-700`, `border-borda`, `bg-creme-50`, `text-texto-suave`… (aliases `primaria`, `destaque`, `foco`)
  - Espaço: `p-espaco-3`, `gap-espaco-4`, `py-espaco-6`…
  - Raio: `rounded-raio-md`, `rounded-raio-lg`, `rounded-raio-xl`, `rounded-raio-arco`
  - Sombra: `shadow-cartao`
  - Texto: `tipo-hero`, `tipo-display`, `tipo-titulo-1`, `tipo-titulo-2`, `tipo-titulo-3`, `tipo-corpo`, `tipo-pequeno`, `tipo-sobretitulo`, `tipo-botao`
  - Fontes: `font-display` (Cinzel, só títulos) e `font-sans` (Source Sans 3)
- Regras de contraste que não podem ser quebradas:
  - `ouro-500` e `ouro-300` só sobre `azul-700`/`azul-900`, nunca como texto em fundo claro.
  - Texto dourado em fundo claro: só `ouro-700`.
  - Foco: anel `foco` em fundo claro; `ouro-300` em fundo azul.
- Logo: aplicar sempre SEM fundo (nada de caixa, círculo ou `bg-branco` atrás, nem no cabeçalho azul). Usar a versão transparente do brasão; `public/brasao-50-anos.webp` ainda tem fundo branco embutido e deve ser trocado por um PNG/SVG transparente. Nunca recolorir nem usar abaixo de 40px de largura.
- Interface em português do Brasil, sem emoji. Ícones de traço (Lucide).
- Design system original (com capa e previews): https://claude.ai/artifact/B4JKL2PxAzgH1duCoz3KtE
