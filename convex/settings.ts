import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

export const get = query({
  args: {},
  handler: async (ctx) => {
    const row = await ctx.db.query('settings').first()
    return row ? { start: row.start, year: row.year, hours: row.hours } : null
  },
})

export const save = mutation({
  args: { start: v.string(), year: v.string(), hours: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db.query('settings').first()
    if (row) await ctx.db.patch(row._id, args)
    else await ctx.db.insert('settings', args)
  },
})