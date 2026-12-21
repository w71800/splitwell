import { afterEach, describe, expect, it, vi } from 'vitest'
import { INVITE_TEXT, INVITE_URL, inviteCopyText, inviteShareData, shareInvite } from '@/utils/invite'

const clipboardWrite = vi.fn<(text: string) => Promise<void>>()

const stubNavigator = (share?: (data: ShareData) => Promise<void>) => {
  vi.stubGlobal('navigator', {
    share,
    clipboard: { writeText: clipboardWrite }
  })
  vi.stubGlobal('isSecureContext', true)
}

afterEach(() => {
  vi.unstubAllGlobals()
  clipboardWrite.mockReset()
})

describe('invite share data', () => {
  it('points to the production signup page', () => {
    expect(INVITE_URL).toBe('https://splitwell.ika-studio.dev/auth?mode=signup')
  })

  it('keeps the url out of the text so apps do not show it twice', () => {
    const data = inviteShareData()
    expect(data.url).toBe(INVITE_URL)
    expect(data.text).toBe(INVITE_TEXT)
    expect(data.text).not.toContain('http')
  })

  it('names the app for the share sheet preview', () => {
    expect(inviteShareData().title).toBe('分得好')
  })

  it('puts text and url together when copying', () => {
    expect(inviteCopyText()).toBe(`${INVITE_TEXT}\n${INVITE_URL}`)
  })
})

describe('shareInvite', () => {
  it('opens the native share sheet when available', async () => {
    const share = vi.fn(async () => {})
    stubNavigator(share)
    await expect(shareInvite()).resolves.toBe('shared')
    expect(share).toHaveBeenCalledWith(inviteShareData())
    expect(clipboardWrite).not.toHaveBeenCalled()
  })

  it('stays quiet when the user cancels', async () => {
    stubNavigator(vi.fn(async () => {
      throw new DOMException('cancel', 'AbortError')
    }))
    await expect(shareInvite()).resolves.toBe('cancelled')
    expect(clipboardWrite).not.toHaveBeenCalled()
  })

  it('copies the invite when sharing is not supported', async () => {
    stubNavigator()
    await expect(shareInvite()).resolves.toBe('copied')
    expect(clipboardWrite).toHaveBeenCalledWith(inviteCopyText())
  })

  it('copies the invite when the share sheet is refused', async () => {
    stubNavigator(vi.fn(async () => {
      throw new DOMException('denied', 'NotAllowedError')
    }))
    await expect(shareInvite()).resolves.toBe('copied')
    expect(clipboardWrite).toHaveBeenCalledWith(inviteCopyText())
  })
})
