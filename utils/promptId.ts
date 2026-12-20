const PROMPT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const WEB_PUSH_PROMPT_ID = 'web-push-v1'

export function isPromptId(value: string) {
  return value.length > 0 && value.length <= 64 && PROMPT_ID.test(value)
}
