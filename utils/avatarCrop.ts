export interface CropFrame {
  viewport: number
  naturalWidth: number
  naturalHeight: number
  zoom: number
  offsetX: number
  offsetY: number
}

export interface CropSource {
  x: number
  y: number
  size: number
  offsetX: number
  offsetY: number
}

export function coverSize(naturalWidth: number, naturalHeight: number, viewport: number) {
  const minSide = Math.min(naturalWidth, naturalHeight)
  return {
    width: viewport * (naturalWidth / minSide),
    height: viewport * (naturalHeight / minSide)
  }
}

export function clampOffset(offset: number, displayed: number, viewport: number) {
  const max = Math.max(0, (displayed - viewport) / 2)
  return Math.min(max, Math.max(-max, offset))
}

export function cropSourceRect(frame: CropFrame): CropSource {
  const base = coverSize(frame.naturalWidth, frame.naturalHeight, frame.viewport)
  const zoom = Math.max(frame.zoom, 1)
  const displayedW = base.width * zoom
  const displayedH = base.height * zoom
  const offsetX = clampOffset(frame.offsetX, displayedW, frame.viewport)
  const offsetY = clampOffset(frame.offsetY, displayedH, frame.viewport)
  const displayScale = displayedW / frame.naturalWidth
  const imgLeft = (frame.viewport - displayedW) / 2 + offsetX
  const imgTop = (frame.viewport - displayedH) / 2 + offsetY
  const rawSize = frame.viewport / displayScale
  const size = Math.min(rawSize, frame.naturalWidth, frame.naturalHeight)
  const x = Math.max(0, Math.min((0 - imgLeft) / displayScale, frame.naturalWidth - size))
  const y = Math.max(0, Math.min((0 - imgTop) / displayScale, frame.naturalHeight - size))
  return { x, y, size, offsetX, offsetY }
}
