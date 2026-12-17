import { cropSourceRect } from '../avatarCrop'

describe('cropSourceRect', () => {
  it('uses the whole square image when zoom is 1', () => {
    const source = cropSourceRect({
      viewport: 200,
      naturalWidth: 400,
      naturalHeight: 400,
      zoom: 1,
      offsetX: 0,
      offsetY: 0
    })
    expect(source.x).toBeCloseTo(0)
    expect(source.y).toBeCloseTo(0)
    expect(source.size).toBeCloseTo(400)
  })

  it('centers a wide image on the short side', () => {
    const source = cropSourceRect({
      viewport: 200,
      naturalWidth: 400,
      naturalHeight: 200,
      zoom: 1,
      offsetX: 0,
      offsetY: 0
    })
    expect(source.x).toBeCloseTo(100)
    expect(source.y).toBeCloseTo(0)
    expect(source.size).toBeCloseTo(200)
  })

  it('moves to the left edge when the image is dragged fully right', () => {
    const source = cropSourceRect({
      viewport: 200,
      naturalWidth: 400,
      naturalHeight: 200,
      zoom: 1,
      offsetX: 500,
      offsetY: 0
    })
    expect(source.offsetX).toBeCloseTo(100)
    expect(source.x).toBeCloseTo(0)
    expect(source.size).toBeCloseTo(200)
  })
})
