import 'server-only'

// Limpa o cache do CDN da Hostinger (hcdn) do site.
//
// O Next manda `Cache-Control: s-maxage=3600, stale-while-revalidate=82800` no HTML, e o CDN
// obedece: sem esta limpeza, uma publicação no Sanity pode levar até 24 h para aparecer,
// mesmo com o revalidateTag já feito no servidor.
//
// Chame só DEPOIS de `revalidateTag(tag, { expire: 0 })`. Com `'max'` o Next ainda entrega a
// página antiga na primeira visita, e o CDN, recém-limpo, guardaria essa cópia de novo.
//
// API: DELETE /api/hosting/v1/accounts/{username}/websites/{domain}/cdn/purge (só o CDN; o cache
// do servidor fica como está). Devolve 422 se o CDN estiver desligado no site.

const API = 'https://developers.hostinger.com/api/hosting/v1'

export type CdnPurgeResult =
  | { purged: true }
  | { purged: false; skipped: string }
  | { purged: false; error: string }

export async function purgeHostingerCdn(): Promise<CdnPurgeResult> {
  const token = process.env.HOSTINGER_API_TOKEN
  const username = process.env.HOSTINGER_USERNAME
  const domain = process.env.HOSTINGER_DOMAIN

  // Sem as variáveis (ex.: em desenvolvimento), não há CDN para limpar.
  if (!token || !username || !domain) {
    return { purged: false, skipped: 'HOSTINGER_API_TOKEN, HOSTINGER_USERNAME ou HOSTINGER_DOMAIN ausente' }
  }

  const url = `${API}/accounts/${encodeURIComponent(username)}/websites/${encodeURIComponent(domain)}/cdn/purge`

  try {
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
    if (res.ok) return { purged: true }
    if (res.status === 422) return { purged: false, skipped: 'CDN desligado no site' }
    const text = await res.text().catch(() => '')
    return { purged: false, error: `Hostinger ${res.status}: ${text.slice(0, 300)}` }
  } catch (error) {
    return { purged: false, error: error instanceof Error ? error.message : String(error) }
  }
}
