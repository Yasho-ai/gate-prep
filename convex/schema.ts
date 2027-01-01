import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  users: defineTable({}),
  settings: defineTable({
    userId: v.optional(v.id('users')),
    start: v.string(),
    year: v.string(),
    hours: v.string(),
    learnStart: v.optional(v.string()),
    learnEnd: v.optional(v.string()),
    revStart: v.optional(v.string()),
    revEnd: v.optional(v.string()),
    mockStart: v.optional(v.string()),
    mockEnd: v.optional(v.string()),
  }).index('by_user', ['userId']),
  topics: defineTable({
    userId: v.id('users'),
    sectionId: v.string(),
    name: v.string(),
    doneOn: v.string(),
  }).index('by_user', ['userId']),
  files: defineTable({
    userId: v.id('users'),
    storageId: v.id('_storage'),
    name: v.string(),
    type: v.string(),
    category: v.optional(v.string()),
    summary: v.optional(v.string()),
  }).index('by_user', ['userId']),
  pyqs: defineTable({
    userId: v.id('users'),
    topic: v.string(),
    question: v.string(),
    pass: v.string(),
    wrong: v.boolean(),
    errorTag: v.optional(v.string()),
    marks: v.optional(v.number()),
  }).index('by_user', ['userId']),
})