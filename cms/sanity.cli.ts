import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'o29ygy9f',
    dataset: 'production',
  },
  deployment: {
    autoUpdates: true,
  },
  typegen: {
    enabled: true,
    path: '../ui/src/**/*.{ts,tsx}',
    schema: 'schema.json',
    generates: '../ui/sanity.types.ts',
    overloadClientMethods: true,
  },
})
