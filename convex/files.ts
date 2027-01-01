import { mutation, query } from './_generated/server'
import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    return await ctx.storage.generateUploadUrl()
  },
})

export const saveFile = mutation({
  args: { storageId: v.id('_storage'), name: v.string(), type: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    await ctx.db.insert('files', { ...args, userId })
  },
})

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) return []
    return await ctx.db
      .query('files')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect()
  },
})

export const url = query({
  args: { storageId: v.id('_storage') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) return null
    return await ctx.storage.getUrl(args.storageId)
  },
})

export const saveSummary = mutation({
  args: { storageId: v.id('_storage'), summary: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    const row = await ctx.db
      .query('files')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .filter((q) => q.eq(q.field('storageId'), args.storageId))
      .first()
    if (row) await ctx.db.patch(row._id, { summary: args.summary })
  },
})