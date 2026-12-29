import { afterEach, describe, expect, it, vi } from 'vitest'
import { installPreventPagePinchZoom, shouldGuardPagePinchZoom } from '../preventPagePinchZoom'

function dispatchCancelable(target: EventTarget, event: Event) {
  target.dispatchEvent(event)
  return event.defaultPrevented
}

function touchEvent(type: string, touchCount: number, scale?: number) {
  const event = new Event(type, { bubbles: true, cancelable: true }) as TouchEvent & { scale?: number }
  Object.defineProperty(event, 'touches', { value: { length: touchCount } })
  if (scale !== undefined) event.scale = scale
  return event
}

describe('shouldGuardPagePinchZoom', () => {
  it('guards coarse pointer devices', () => {
    const target = {
      matchMedia: (query: string) => ({ matches: query === '(any-pointer: coarse)' }),
      navigator: { maxTouchPoints: 0 }
    } as unknown as Window
    expect(shouldGuardPagePinchZoom(target)).toBe(true)
  })

  it('leaves fine pointer desktops alone', () => {
    const target = {
      matchMedia: () => ({ matches: false }),
      navigator: { maxTouchPoints: 0 }
    } as unknown as Window
    expect(shouldGuardPagePinchZoom(target)).toBe(false)
  })
})

describe('installPreventPagePinchZoom', () => {
  let uninstall: (() => void) | undefined

  afterEach(() => {
    uninstall?.()
    uninstall = undefined
  })

  it('cancels iOS gesture events and multi-touch moves', () => {
    uninstall = installPreventPagePinchZoom(document)

    expect(dispatchCancelable(document, new Event('gesturestart', { bubbles: true, cancelable: true }))).toBe(true)
    expect(dispatchCancelable(document, new Event('gesturechange', { bubbles: true, cancelable: true }))).toBe(true)
    expect(dispatchCancelable(document, touchEvent('touchstart', 2))).toBe(true)
    expect(dispatchCancelable(document, touchEvent('touchmove', 2))).toBe(true)
    expect(dispatchCancelable(document, touchEvent('touchmove', 1, 1.4))).toBe(true)
  })

  it('lets single-touch scrolling, tapping, and typing through', () => {
    uninstall = installPreventPagePinchZoom(document)

    expect(dispatchCancelable(document, touchEvent('touchstart', 1))).toBe(false)
    expect(dispatchCancelable(document, touchEvent('touchmove', 1, 1))).toBe(false)
    expect(dispatchCancelable(document, new Event('click', { bubbles: true, cancelable: true }))).toBe(false)
  })

  it('still delivers the original event to component handlers', () => {
    uninstall = installPreventPagePinchZoom(document)
    const stage = document.createElement('div')
    document.body.appendChild(stage)
    const onPointerMove = vi.fn()
    const onTouchMove = vi.fn()
    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('touchmove', onTouchMove)

    stage.dispatchEvent(new Event('pointermove', { bubbles: true, cancelable: true }))
    stage.dispatchEvent(touchEvent('touchmove', 2))

    expect(onPointerMove).toHaveBeenCalledOnce()
    expect(onTouchMove).toHaveBeenCalledOnce()
    stage.remove()
  })

  it('stops guarding after uninstall', () => {
    uninstall = installPreventPagePinchZoom(document)
    uninstall()
    uninstall = undefined

    expect(dispatchCancelable(document, new Event('gesturestart', { bubbles: true, cancelable: true }))).toBe(false)
    expect(dispatchCancelable(document, touchEvent('touchmove', 2))).toBe(false)
  })
})
