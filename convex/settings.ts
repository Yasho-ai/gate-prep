import { mutation, query, type QueryCtx } from './_generated/server'
import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'
import type { Doc } from './_generated/dataModel'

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
    if (!row) return null
    return {
      start: row.start,
      year: row.year,
      hours: row.hours,
      learnStart: row.learnStart,
      learnEnd: row.learnEnd,
      revStart: row.revStart,
      revEnd: row.revEnd,
      mockStart: row.mockStart,
      mockEnd: row.mockEnd,
    }
  },
})

export const save = mutation({
  args: {
    start: v.optional(v.string()),
    year: v.optional(v.string()),
    hours: v.optional(v.string()),
    learnStart: v.optional(v.string()),
    learnEnd: v.optional(v.string()),
    revStart: v.optional(v.string()),
    revEnd: v.optional(v.string()),
    mockStart: v.optional(v.string()),
    mockEnd: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, row } = await mine(ctx)
    if (!userId) throw new Error('Please sign in')

    // Only change the fields that were sent
    const patch: Partial<Doc<'settings'>> = {}
    if (args.start !== undefined) patch.start = args.start
    if (args.year !== undefined) patch.year = args.year
    if (args.hours !== undefined) patch.hours = args.hours
    if (args.learnStart !== undefined) patch.learnStart = args.learnStart
    if (args.learnEnd !== undefined) patch.learnEnd = args.learnEnd
    if (args.revStart !== undefined) patch.revStart = args.revStart
    if (args.revEnd !== undefined) patch.revEnd = args.revEnd
    if (args.mockStart !== undefined) patch.mockStart = args.mockStart
    if (args.mockEnd !== undefined) patch.mockEnd = args.mockEnd

    if (row) await ctx.db.patch(row._id, patch)
    else
      await ctx.db.insert('settings', {
        ...patch,
        userId,
        start: args.start ?? '',
        year: args.year ?? '2028',
        hours: args.hours ?? '1.5',
      })
  },
})