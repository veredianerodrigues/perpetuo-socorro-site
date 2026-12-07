import type { StructureResolver } from 'sanity/structure'

// Organização do Studio. Na Etapa 2 entram o singleton siteSettings,
// os slides e o syncStatus/instagramPost como somente leitura.
export const structure: StructureResolver = (S) =>
  S.list().title('Conteúdo').items(S.documentTypeListItems())
