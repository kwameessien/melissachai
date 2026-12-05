import {ImagesIcon} from '@sanity/icons/Images'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {paletteOptions, toneOptions} from '../palette'

const colourField = (description: string) =>
  defineField({
    name: 'colour',
    title: 'Colour',
    type: 'string',
    description,
    options: {list: paletteOptions, layout: 'dropdown'},
    validation: (rule) => rule.required(),
  })

const toneField = defineField({
  name: 'tone',
  title: 'Text colour',
  type: 'string',
  options: {list: toneOptions, layout: 'radio'},
  initialValue: 'dark',
  validation: (rule) => rule.required(),
})

const creditsField = defineField({
  name: 'credits',
  title: 'Credits',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'object',
      name: 'credit',
      fields: [
        defineField({name: 'role', title: 'Role', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
      ],
      preview: {select: {title: 'name', subtitle: 'role'}},
    }),
  ],
})

const galleryField = defineField({
  name: 'gallery',
  title: 'Gallery',
  type: 'array',
  description: 'Portrait photos sit side by side; landscape photos span the full width.',
  of: [defineArrayMember({type: 'imageWithAlt'})],
  options: {layout: 'grid'},
})

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  icon: ImagesIcon,
  groups: [
    {name: 'panel', title: 'Home panel', default: true},
    {name: 'page', title: 'Project page'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: ['panel', 'page'],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'page',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      group: 'panel',
      description: 'Position on the home page and the Work page (1 is first).',
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: 'featured',
      title: 'Show on homepage',
      type: 'boolean',
      group: 'panel',
      description: 'On: the project gets a panel on the home page. Every project is listed on the Work page either way.',
      initialValue: true,
    }),
    defineField({
      name: 'roles',
      title: 'Roles (short)',
      type: 'string',
      group: 'panel',
      description: 'Shown under the title on the home panel, e.g. "Production · Event Design".',
    }),
    {...colourField('The panel colour. On hover it lifts to reveal the cover photo.'), group: 'panel'},
    {...toneField, group: 'panel'},
    defineField({
      name: 'cover',
      title: 'Cover photo',
      type: 'imageWithAlt',
      group: ['panel', 'page'],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'page',
      description: 'Listed beside the title on the project page, e.g. New York, Production.',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      group: 'page',
      rows: 8,
      description: 'Leave a blank line between paragraphs.',
    }),
    {...creditsField, group: 'page'},
    {...galleryField, group: 'page'},
    defineField({
      name: 'caption',
      title: 'Gallery caption',
      type: 'string',
      group: 'page',
      description: 'Shown under the first gallery photo.',
    }),
    defineField({
      name: 'subProjectsLabel',
      title: 'Sub-projects heading',
      type: 'string',
      group: 'page',
      description: 'For projects made of several shoots, e.g. "Seven editorials".',
    }),
    defineField({
      name: 'subProjects',
      title: 'Sub-projects',
      type: 'array',
      group: 'page',
      description:
        'Optional. When filled in, the page shows these as colour bands instead of a single cover photo. A sub-project with a slug and gallery gets its own page, and its band links there.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'subProject',
          fields: [
            defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
            colourField('The band colour.'),
            toneField,
            defineField({
              name: 'image',
              title: 'Band photo',
              type: 'imageWithAlt',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'slug',
              title: 'Slug',
              type: 'slug',
              description: 'The end of its page address, e.g. kapital for /work/haven/kapital.',
              options: {source: (_doc, {parent}) => (parent as {title?: string})?.title ?? ''},
            }),
            defineField({
              name: 'tags',
              title: 'Tags',
              type: 'array',
              description: 'Listed beside the title on its page. Leave empty to use the project’s tags.',
              of: [defineArrayMember({type: 'string'})],
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 6,
              description: 'Leave a blank line between paragraphs.',
            }),
            defineField({
              name: 'links',
              title: 'Links',
              type: 'array',
              description: 'Optional. Shown on the band, e.g. a product name linking to its Instagram post.',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'link',
                  fields: [
                    defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
                    defineField({
                      name: 'url',
                      title: 'URL',
                      type: 'url',
                      validation: (r) => r.required().uri({scheme: ['https', 'http']}),
                    }),
                  ],
                  preview: {select: {title: 'label', subtitle: 'url'}},
                }),
              ],
            }),
            defineField({
              name: 'video',
              title: 'Video',
              type: 'file',
              description:
                'Optional. An MP4 played at the top of its page, with the band photo as its poster. Keep it under ~50 MB (H.264, “fast start”).',
              options: {accept: 'video/mp4'},
            }),
            creditsField,
            galleryField,
          ],
          preview: {select: {title: 'title', media: 'image'}},
        }),
      ],
    }),
  ],
  orderings: [{title: 'Home order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {title: 'title', subtitle: 'roles', media: 'cover', order: 'order'},
    prepare: ({title, subtitle, media, order}) => ({
      title: order ? `${String(order).padStart(2, '0')} — ${title}` : title,
      subtitle,
      media,
    }),
  },
})
