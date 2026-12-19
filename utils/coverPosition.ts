export interface CoverViewport {
  width: number
  height: number
}

export interface CoverDisplaySize {
  width: number
  height: number
  scale: number
}

export function clampCoverPosition(value: number) {
  if (!Number.isFinite(value)) return 50
  return Math.min(100, Math.max(0, value))
}

export function coverDisplaySize(
  naturalWidth: number,
  naturalHeight: number,
  viewport: CoverViewport
): CoverDisplaySize {
  if (naturalWidth <= 0 || naturalHeight <= 0 || viewport.width <= 0 || viewport.height <= 0) {
    return { width: viewport.width, height: viewport.height, scale: 1 }
  }
  const scale = Math.max(viewport.width / naturalWidth, viewport.height / naturalHeight)
  return {
    width: naturalWidth * scale,
    height: naturalHeight * scale,
    scale
  }
}

export function dragCoverPosition(input: {
  startX: number
  startY: number
  deltaX: number
  deltaY: number
  displayedWidth: number
  displayedHeight: number
  viewportWidth: number
  viewportHeight: number
}) {
  const overflowX = Math.max(0, input.displayedWidth - input.viewportWidth)
  const overflowY = Math.max(0, input.displayedHeight - input.viewportHeight)
  const nextX = overflowX === 0 ? 50 : input.startX - (input.deltaX / overflowX) * 100
  const nextY = overflowY === 0 ? 50 : input.startY - (input.deltaY / overflowY) * 100
  return {
    x: clampCoverPosition(nextX),
    y: clampCoverPosition(nextY)
  }
}

export async function compressCoverImage(file: File, maxSide = 1600) {
  const url = URL.createObjectURL(file)
  try {
    const image = await loadImage(url)
    const longest = Math.max(image.naturalWidth, image.naturalHeight)
    const scale = longest > maxSide ? maxSide / longest : 1
    const width = Math.max(1, Math.round(image.naturalWidth * scale))
    const height = Math.max(1, Math.round(image.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('無法處理這張圖片')
    ctx.drawImage(image, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', 0.86)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('無法讀取這張圖片'))
    image.src = src
  })
}
