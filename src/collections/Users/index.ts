import type { CollectionConfig } from 'payload'
import { tenantsArrayField } from '@payloadcms/plugin-multi-tenant/fields'

import { isSuperAdmin } from '@/access/isSuperAdmin'

const businessMembershipField = tenantsArrayField({
  tenantsArrayFieldName: 'businessMemberships',
  tenantsCollectionSlug: 'businesses',
  tenantsArrayTenantFieldName: 'business',
  arrayFieldAccess: {
    read: () => true,
    create: ({ req }) => isSuperAdmin(req.user),
    update: ({ req }) => isSuperAdmin(req.user),
  },
  tenantFieldAccess: {
    read: () => true,
    create: ({ req }) => isSuperAdmin(req.user),
    update: ({ req }) => isSuperAdmin(req.user),
  },
})

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req }) => isSuperAdmin(req.user),
    create: () => true,
    delete: ({ req }) => isSuperAdmin(req.user),
    read: ({ req, id }) => isSuperAdmin(req.user) || req.user?.id === id,
    update: ({ req, id }) => isSuperAdmin(req.user) || req.user?.id === id,
  },
  admin: {
    defaultColumns: ['name', 'email'],
    hidden: ({ user }) => !isSuperAdmin(user),
    useAsTitle: 'email',
  },
  auth: {
    verify: false,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      admin: {
        position: 'sidebar',
      },
      name: 'roles',
      type: 'select',
      hasMany: true,
      defaultValue: ['business-owner'],
      options: [
        {
          label: 'Super Admin',
          value: 'super-admin',
        },
        {
          label: 'Business Owner',
          value: 'business-owner',
        },
        {
          label: 'Team Member',
          value: 'staff',
        },
      ],
      access: {
        update: ({ req }) => isSuperAdmin(req.user),
      },
    },
    {
      ...businessMembershipField,
      admin: {
        ...(businessMembershipField?.admin || {}),
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
