import { and, eq } from 'drizzle-orm'
import { createError } from 'h3'
import { isPromptId } from '../../utils/promptId'
import { db, ensureDb } from '../db/client'
import { dismissedPrompts } from '../db/schema'

export async function listDismissedPrompts(userId: string) {
  await ensureDb()
  const rows = await db.select({ promptId: dismissedPrompts.promptId })
    .from(dismissedPrompts)
    .where(eq(dismissedPrompts.userId, userId))
  return { ids: rows.map(row => row.promptId) }
}

export async function dismissPrompt(userId: string, promptId: string | undefined) {
  const id = promptId?.trim() ?? ''
  if (!isPromptId(id)) throw createError({ statusCode: 400, message: '引導代碼不正確' })
  await ensureDb()
  const existing = await db.select({ promptId: dismissedPrompts.promptId })
    .from(dismissedPrompts)
    .where(and(eq(dismissedPrompts.userId, userId), eq(dismissedPrompts.promptId, id)))
    .limit(1)
  if (!existing.length) {
    await db.insert(dismissedPrompts).values({
      userId,
      promptId: id,
      dismissedAt: Date.now()
    })
  }
  return { ok: true }
}
