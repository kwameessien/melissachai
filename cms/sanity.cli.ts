import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'o29ygy9f',
    dataset: 'production',
  },
  deployment: {
    // Hosted at https://melissachai.sanity.studio
    appId: 'a95hoxesul8nzz06o33km5v8',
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
