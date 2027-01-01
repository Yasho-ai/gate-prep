import { mutation, query } from './_generated/server'
import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) return []
    return await ctx.db
      .query('pyqs')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect()
  },
})

export const add = mutation({
  args: {
    topic: v.string(),
    question: v.string(),
    pass: v.string(), // 'Pass 1' | 'Pass 2 (Wrong)' | 'Pass 3 (Timed)'
    wrong: v.boolean(),
    errorTag: v.optional(v.string()), // 'Concept' | 'Formula' | 'Silly' | 'Time'
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    await ctx.db.insert('pyqs', { ...args, userId })
  },
})

export const setTag = mutation({
  args: { id: v.id('pyqs'), errorTag: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    const row = await ctx.db.get(args.id)
    if (!row || row.userId !== userId) throw new Error('Not found')
    await ctx.db.patch(args.id, { errorTag: args.errorTag })
  },
})