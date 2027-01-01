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

export const addAttempt = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    const existing = await ctx.db
      .query('pyqs')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect()
    await ctx.db.insert('pyqs', {
      userId,
      topic: `PYQ${existing.length + 1}`,
      question: 'attempt',
      pass: 'attempt',
      wrong: false,
    })
  },
})

export const setMarks = mutation({
  args: { id: v.id('pyqs'), marks: v.number() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Please sign in')
    const row = await ctx.db.get(args.id)
    if (!row || row.userId !== userId) throw new Error('Not found')
    await ctx.db.patch(args.id, { marks: args.marks })
  },
})