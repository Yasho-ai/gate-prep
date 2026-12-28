import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  users: defineTable({}),
  settings: defineTable({
    userId: v.optional(v.id('users')),
    start: v.string(),
    year: v.string(),
    hours: v.string(),
  }).index('by_user', ['userId']),
})