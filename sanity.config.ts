'use client'

// Configuração do Sanity Studio embutido em /studio.

import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'

import { apiVersion, dataset, projectId } from './sanity/env'
import { schemaTypes } from './sanity/schemaTypes'
import { structure } from './sanity/structure'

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
})
