import type { Access, CollectionConfig } from 'payload'

const own: Access = ({ req }) =>
  req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'displayName', group: 'Passport Club' },
  auth: { maxLoginAttempts: 8, lockTime: 600000, tokenExpiration: 604800 },
  access: {
    admin: () => false,
    create: () => true,
    read: own,
    update: own,
    delete: own,
  },
  fields: [
    { name: 'displayName', type: 'text', required: true, minLength: 2, maxLength: 40 },
    { name: 'country', type: 'text', required: true, maxLength: 60 },
    { name: 'bio', type: 'textarea', maxLength: 240 },
    { name: 'favorite', type: 'relationship', relationTo: 'members' },
    {
      name: 'passportNumber', type: 'text',
      defaultValue: () => `ST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      access: { create: () => false, update: () => false },
    },
  ],
}
