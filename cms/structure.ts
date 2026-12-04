import {CogIcon} from '@sanity/icons/Cog'
import {DocumentIcon} from '@sanity/icons/Document'
import {ImagesIcon} from '@sanity/icons/Images'
import {UserIcon} from '@sanity/icons/User'
import type {StructureResolver} from 'sanity/structure'

const singletonTypes = new Set(['siteSettings', 'about'])
const handledTypes = new Set([...singletonTypes, 'page', 'project'])

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Projects')
        .icon(ImagesIcon)
        .child(
          S.documentTypeList('project')
            .title('Projects')
            .defaultOrdering([{field: 'order', direction: 'asc'}]),
        ),
      S.listItem()
        .title('About & contact')
        .icon(UserIcon)
        .child(S.document().schemaType('about').documentId('about').title('About & contact')),
      S.divider(),
      S.listItem()
        .title('Site settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site settings')),
      S.listItem().title('Pages').icon(DocumentIcon).child(S.documentTypeList('page').title('Pages')),
      ...S.documentTypeListItems().filter((item) => !handledTypes.has(item.getId() ?? '')),
    ])
