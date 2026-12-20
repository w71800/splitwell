import { describe, expect, it } from 'vitest'
import { isPromptId, WEB_PUSH_PROMPT_ID } from '@/utils/promptId'

describe('prompt id', () => {
  it('accepts the web push guide id', () => {
    expect(isPromptId(WEB_PUSH_PROMPT_ID)).toBe(true)
    expect(isPromptId('offline-v1')).toBe(true)
  })

  it('rejects empty or unsafe ids', () => {
    expect(isPromptId('')).toBe(false)
    expect(isPromptId('Web-Push')).toBe(false)
    expect(isPromptId('web_push')).toBe(false)
    expect(isPromptId('../x')).toBe(false)
  })
})
