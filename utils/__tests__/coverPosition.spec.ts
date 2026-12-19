import { clampCoverPosition, coverDisplaySize, dragCoverPosition } from '../coverPosition'

describe('coverDisplaySize', () => {
  it('fills a wide banner using the larger scale', () => {
    const size = coverDisplaySize(1600, 900, { width: 400, height: 200 })
    expect(size.scale).toBeCloseTo(400 / 1600)
    expect(size.width).toBeCloseTo(400)
    expect(size.height).toBeCloseTo(225)
  })

  it('fills a tall image by matching banner height', () => {
    const size = coverDisplaySize(400, 800, { width: 400, height: 200 })
    expect(size.scale).toBeCloseTo(1)
    expect(size.width).toBeCloseTo(400)
    expect(size.height).toBeCloseTo(800)
  })
})

describe('dragCoverPosition', () => {
  it('stays centered when the image already fits', () => {
    const next = dragCoverPosition({
      startX: 50,
      startY: 50,
      deltaX: 40,
      deltaY: -20,
      displayedWidth: 400,
      displayedHeight: 200,
      viewportWidth: 400,
      viewportHeight: 200
    })
    expect(next).toEqual({ x: 50, y: 50 })
  })

  it('moves toward the top when the image is dragged down', () => {
    const next = dragCoverPosition({
      startX: 50,
      startY: 50,
      deltaX: 0,
      deltaY: 25,
      displayedWidth: 400,
      displayedHeight: 300,
      viewportWidth: 400,
      viewportHeight: 200
    })
    expect(next.x).toBeCloseTo(50)
    expect(next.y).toBeCloseTo(25)
  })

  it('clamps at the edges', () => {
    const next = dragCoverPosition({
      startX: 10,
      startY: 90,
      deltaX: 80,
      deltaY: -80,
      displayedWidth: 500,
      displayedHeight: 400,
      viewportWidth: 400,
      viewportHeight: 200
    })
    expect(next.x).toBe(0)
    expect(next.y).toBe(100)
  })
})

describe('clampCoverPosition', () => {
  it('defaults invalid values to the center', () => {
    expect(clampCoverPosition(Number.NaN)).toBe(50)
  })
})
