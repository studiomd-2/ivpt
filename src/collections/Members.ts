import type { CollectionConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

function refreshPassport() {
  revalidateTag('club-members', { expire: 0 })
  revalidatePath('/', 'page')
}

export const Members: CollectionConfig = {
  slug: 'members',
  admin: { useAsTitle: 'name', group: 'Passport Club' },
  orderable: true,
  access: {
    read: () => true,
    create: ({ req }) => req.user?.collection === 'admins',
    update: ({ req }) => req.user?.collection === 'admins',
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    afterChange: [() => { refreshPassport() }],
    afterDelete: [() => { refreshPassport() }],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'korean', type: 'text' },
    { name: 'positions', type: 'text', required: true },
    { name: 'generation', type: 'text' },
    { name: 'debut', type: 'text' },
    { name: 'group', type: 'text', required: true },
    { name: 'company', type: 'text' },
    { name: 'birthDate', type: 'text' },
    { name: 'birthplace', type: 'text' },
    { name: 'color', type: 'select', options: ['pink', 'blue', 'gold', 'teal', 'silver'], required: true },
    { name: 'bio', type: 'textarea', required: true },
    { name: 'wins', type: 'number', min: 0, required: true },
    { name: 'firstWin', type: 'text' },
    { name: 'portrait', type: 'upload', relationTo: 'media' },
    { name: 'photoCredit', type: 'text' },
    {
      name: 'dates', type: 'array', fields: [
        { name: 'page', type: 'number', required: true, min: 1, max: 22 },
        { name: 'date', type: 'date', required: true },
        { name: 'zone', type: 'text', required: true },
        { name: 'city', type: 'text', required: true },
        { name: 'country', type: 'text', required: true },
        { name: 'venue', type: 'text', required: true },
        { name: 'event', type: 'text', required: true },
      ],
    },
  ],
}
