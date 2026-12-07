// Configuração do Sanity lida das variáveis de ambiente (ver .env.example).
// As NEXT_PUBLIC_* precisam ser referenciadas por extenso para o Next embuti-las no bundle.

export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-02-01'

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  'Falta a variável NEXT_PUBLIC_SANITY_DATASET',
)

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  'Falta a variável NEXT_PUBLIC_SANITY_PROJECT_ID',
)

function assertValue<T>(value: T | undefined, errorMessage: string): T {
  if (value === undefined || value === '') {
    throw new Error(errorMessage)
  }
  return value
}
