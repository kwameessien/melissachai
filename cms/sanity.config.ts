import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

export default defineConfig({
  name: 'default',
  title: 'Melissa Chai',

  projectId: 'o29ygy9f',
  dataset: 'production',

  plugins: [structureTool({structure}), visionTool()],

  schema: {
    types: schemaTypes,
  },

  document: {
    // About and Site settings are single documents, so hide them from "Create new".
    newDocumentOptions: (prev) =>
      prev.filter((item) => !['about', 'siteSettings'].includes(item.templateId)),
  },
})
