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
  topics: defineTable({
    userId: v.id('users'),
    sectionId: v.string(),
    name: v.string(),
    doneOn: v.string(), // date you finished it, YYYY-MM-DD
  }).index('by_user', ['userId']),
    files: defineTable({
    userId: v.id('users'),
    storageId: v.id('_storage'),
    name: v.string(),
    type: v.string(),
  }).index('by_user', ['userId']),
})