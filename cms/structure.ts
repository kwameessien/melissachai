import {CogIcon, DocumentIcon} from '@sanity/icons'
import type {StructureResolver} from 'sanity/structure'

const singletonTypes = new Set(['siteSettings'])

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site settings')),
      S.divider(),
      S.listItem().title('Pages').icon(DocumentIcon).child(S.documentTypeList('page').title('Pages')),
      ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId() ?? '') && item.getId() !== 'page'),
    ])
