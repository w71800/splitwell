const RESET_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const RESET_CODE_LENGTH = 8
export const RESET_CODE_TTL_MS = 15 * 60 * 1000

export function normalizeResetCode(code: string) {
  return code.trim().toUpperCase().replace(/[\s-]/g, '')
}

export function generateResetCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(RESET_CODE_LENGTH))
  return [...bytes].map(byte => RESET_CODE_ALPHABET[byte % RESET_CODE_ALPHABET.length]).join('')
}

export function isResetCodeFormat(code: string) {
  const normalized = normalizeResetCode(code)
  return normalized.length === RESET_CODE_LENGTH
    && [...normalized].every(char => RESET_CODE_ALPHABET.includes(char))
}
