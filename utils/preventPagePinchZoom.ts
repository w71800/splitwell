const LISTENER_OPTIONS: AddEventListenerOptions = { capture: true, passive: false }

type PinchTouchEvent = TouchEvent & { scale?: number }

export function shouldGuardPagePinchZoom(target: Window = window): boolean {
  if (typeof target.matchMedia !== 'function') {
    return target.navigator.maxTouchPoints > 0
  }
  // 只在有粗指標的觸控環境啟用，避免擋到桌機 Safari 觸控板縮放。
  return target.matchMedia('(any-pointer: coarse)').matches
}

function isPagePinchTouch(event: PinchTouchEvent): boolean {
  if (event.touches.length > 1) return true
  return typeof event.scale === 'number' && event.scale !== 1
}

export function installPreventPagePinchZoom(doc: Document = document): () => void {
  const preventGesture = (event: Event) => {
    event.preventDefault()
  }

  const preventMultiTouch = (event: TouchEvent) => {
    if (isPagePinchTouch(event)) event.preventDefault()
  }

  // iOS Safari 會忽略 viewport 的縮放限制，且不一定用 touch-action 擋住整頁 pinch。
  // gesture* 是 WebKit 的 pinch 事件；touchstart/touchmove 補上多指縮放。
  // preventDefault 只取消瀏覽器預設縮放，元件自己的 pointer／touch 處理仍會收到事件。
  doc.addEventListener('gesturestart', preventGesture, LISTENER_OPTIONS)
  doc.addEventListener('gesturechange', preventGesture, LISTENER_OPTIONS)
  doc.addEventListener('gestureend', preventGesture, LISTENER_OPTIONS)
  doc.addEventListener('touchstart', preventMultiTouch, LISTENER_OPTIONS)
  doc.addEventListener('touchmove', preventMultiTouch, LISTENER_OPTIONS)

  return () => {
    doc.removeEventListener('gesturestart', preventGesture, LISTENER_OPTIONS)
    doc.removeEventListener('gesturechange', preventGesture, LISTENER_OPTIONS)
    doc.removeEventListener('gestureend', preventGesture, LISTENER_OPTIONS)
    doc.removeEventListener('touchstart', preventMultiTouch, LISTENER_OPTIONS)
    doc.removeEventListener('touchmove', preventMultiTouch, LISTENER_OPTIONS)
  }
}
