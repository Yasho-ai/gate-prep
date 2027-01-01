import { mutation, query } from './_generated/server'
import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) return []
    return await ctx.db
      .query('topics')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect()
  },
})

export const markDone = mutation({
  args: { sectionId: v.string(), name: v.string(), doneOn: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    await ctx.db.insert('topics', { ...args, userId })
  },
})

export const unmark = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    const rows = await ctx.db
      .query('topics')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect()
    for (const row of rows) {
      if (row.name === args.name) await ctx.db.delete(row._id)
    }
  },
})