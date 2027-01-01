import { mutation, query, type QueryCtx } from './_generated/server'
import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

async function mine(ctx: QueryCtx) {
  const userId = await getAuthUserId(ctx)
  if (!userId) return { userId: null, row: null }
  const row = await ctx.db
    .query('settings')
    .withIndex('by_user', (q) => q.eq('userId', userId))
    .first()
  return { userId, row }
}

export const get = query({
  args: {},
  handler: async (ctx) => {
    const { row } = await mine(ctx)
    return row
      ? {
          start: row.start,
          year: row.year,
          hours: row.hours,
          learnStart: row.learnStart,
          learnEnd: row.learnEnd,
        }
      : null
  },
})

export const save = mutation({
  args: {
    start: v.string(),
    year: v.string(),
    hours: v.string(),
    learnStart: v.optional(v.string()),
    learnEnd: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, row } = await mine(ctx)
    if (!userId) throw new Error('Please sign in')
    if (row) await ctx.db.patch(row._id, args)
    else await ctx.db.insert('settings', { ...args, userId })
  },
})