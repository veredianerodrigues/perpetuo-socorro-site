'use client'

// Configuração do Sanity Studio embutido em /studio.

import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'

import { optimizedImageSource } from './sanity/components/optimized-image-source'
import { apiVersion, dataset, projectId } from './sanity/env'
import {
  NOT_CREATABLE_TYPES,
  schemaTypes,
  SINGLETON_TYPES,
  SYNC_ONLY_TYPES,
} from './sanity/schemaTypes'
import { structure } from './sanity/structure'

const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  basePath: '/studio',
  title: 'Paróquia Perpétuo Socorro',
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({ structure }),
    // Vision: console de consultas GROQ no Studio
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  form: {
    image: {
      // Toda imagem nova passa pela conversão para WebP ("Enviar imagem").
      // A fonte padrão continua disponível para reaproveitar imagens já enviadas.
      directUploads: false,
      assetSources: (previous) => [optimizedImageSource, ...previous],
    },
  },
  document: {
    // Singletons e posts do Instagram não aparecem no botão "Criar".
    newDocumentOptions: (previous, { creationContext }) =>
      creationContext.type === 'global'
        ? previous.filter((item) => !NOT_CREATABLE_TYPES.includes(item.templateId))
        : previous,
    actions: (previous, { schemaType }) => {
      // Gravados só pelo sync: nenhuma ação no Studio.
      if (SYNC_ONLY_TYPES.includes(schemaType)) return []
      // Singletons: sem duplicar nem apagar.
      if ((SINGLETON_TYPES as readonly string[]).includes(schemaType)) {
        return previous.filter(({ action }) => action && SINGLETON_ACTIONS.has(action))
      }
      return previous
    },
  },
})
