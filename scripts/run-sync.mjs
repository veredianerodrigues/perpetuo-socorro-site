// Chama a rota do sync do Instagram como o cron faz, com o CRON_SECRET do .env.local.
//
//   npm run sync                 -> http://localhost:3000 (com `npm run dev` rodando)
//   npm run sync -- https://perpetuosocorroneva.com.br

const base = process.argv[2] ?? 'http://localhost:3000'
const secret = process.env.CRON_SECRET

if (!secret) {
  console.error('Falta CRON_SECRET no .env.local.')
  process.exit(1)
}

let response
try {
  response = await fetch(new URL('/api/cron/instagram', base), {
    headers: { Authorization: `Bearer ${secret}` },
    signal: AbortSignal.timeout(120_000),
  })
} catch {
  console.error(`Não foi possível conectar em ${base}. O site está rodando? (npm run dev)`)
  process.exit(1)
}
const body = await response.json().catch(() => null)
console.log(`HTTP ${response.status}`)
console.log(JSON.stringify(body, null, 2))
process.exit(response.ok ? 0 : 1)
