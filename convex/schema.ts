import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  settings: defineTable({ start: v.string(), year: v.string(), hours: v.string() }),
})