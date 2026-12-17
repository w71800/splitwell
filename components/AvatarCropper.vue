<template lang="pug">
.cropper(@click.self="close")
  .panel
    h2 調整頭貼
    .stage(
      :class="{ grabbing: dragging }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointercancel="endDrag"
      @wheel.prevent="onWheel"
    )
      img.photo(
        v-if="loaded"
        :src="url"
        alt=""
        draggable="false"
        :style="imageStyle"
      )
      .shade
    p.hint 拖曳調整位置，滾輪或滑桿可以縮放
    .preview
      p 預覽
      canvas(ref="preview" width="112" height="112")
    label.zoom
      span 縮放
      input(v-model.number="zoom" type="range" min="1" max="3" step="0.01")
    p.error(v-if="message") {{ message }}
    .actions
      button.ghost(type="button" :disabled="saving" @click="close") 取消
      button(type="button" :disabled="!canConfirm" @click="confirm") 使用這張
</template>

<script setup lang="ts">
import { coverSize, cropSourceRect } from '@/utils/avatarCrop'

const VIEWPORT = 280
const OUTPUT = 512

const props = defineProps<{
  file: File
  saving?: boolean
  error?: string
}>()

const emit = defineEmits<{
  cancel: []
  confirm: [avatar: string]
}>()

const preview = ref<HTMLCanvasElement | null>(null)
const url = URL.createObjectURL(props.file)
const zoom = ref(1)
const offset = reactive({ x: 0, y: 0 })
const dragging = ref(false)
const loaded = ref(false)
const readError = ref('')
const drag = { x: 0, y: 0, originX: 0, originY: 0 }
let image: HTMLImageElement | null = null

const message = computed(() => props.error || readError.value)
const frame = computed(() => {
  if (!loaded.value || !image) return null
  return cropSourceRect({
    viewport: VIEWPORT,
    naturalWidth: image.naturalWidth,
    naturalHeight: image.naturalHeight,
    zoom: zoom.value,
    offsetX: offset.x,
    offsetY: offset.y
  })
})
const imageStyle = computed(() => {
  if (!image || !frame.value) return {}
  const base = coverSize(image.naturalWidth, image.naturalHeight, VIEWPORT)
  const { offsetX, offsetY } = frame.value
  return {
    width: `${base.width}px`,
    height: `${base.height}px`,
    transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${Math.max(zoom.value, 1)})`
  }
})
const canConfirm = computed(() => loaded.value && !readError.value && !props.saving)

const draw = (canvas: HTMLCanvasElement, size: number) => {
  if (!image || !frame.value) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { x, y, size: sourceSize } = frame.value
  ctx.clearRect(0, 0, size, size)
  ctx.drawImage(image, x, y, sourceSize, sourceSize, 0, 0, size, size)
}

const drawPreview = () => {
  if (!preview.value || !loaded.value) return
  draw(preview.value, 112)
}

const close = () => {
  if (props.saving) return
  emit('cancel')
}

const confirm = () => {
  if (!canConfirm.value) return
  const canvas = document.createElement('canvas')
  canvas.width = OUTPUT
  canvas.height = OUTPUT
  draw(canvas, OUTPUT)
  emit('confirm', canvas.toDataURL('image/jpeg', 0.86))
}

const onPointerDown = (event: PointerEvent) => {
  if (!loaded.value) return
  dragging.value = true
  drag.x = event.clientX
  drag.y = event.clientY
  drag.originX = offset.x
  drag.originY = offset.y
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

const onPointerMove = (event: PointerEvent) => {
  if (!dragging.value) return
  offset.x = drag.originX + event.clientX - drag.x
  offset.y = drag.originY + event.clientY - drag.y
}

const endDrag = () => {
  dragging.value = false
}

const onWheel = (event: WheelEvent) => {
  const next = zoom.value + (event.deltaY < 0 ? 0.08 : -0.08)
  zoom.value = Math.min(3, Math.max(1, Number(next.toFixed(2))))
}

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') close()
}

watch(frame, () => drawPreview(), { flush: 'post' })

onMounted(() => {
  window.addEventListener('keydown', onKey)
  image = new Image()
  image.onload = () => {
    loaded.value = true
  }
  image.onerror = () => {
    readError.value = '無法讀取這張圖片'
  }
  image.src = url
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  URL.revokeObjectURL(url)
})
</script>

<style scoped lang="sass">
.cropper
  position: fixed
  inset: 0
  z-index: 1100
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  background: rgba(18, 28, 24, 0.48)

.panel
  width: min(420px, 100%)
  max-height: calc(100vh - 48px)
  overflow: auto
  padding: 22px 20px 20px
  border-radius: 22px
  background: #fff
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.28)
  h2
    text-align: center
    font-size: 1.05rem
    font-weight: $font_weight_semibold
    color: $color_ink

.stage
  width: 280px
  height: 280px
  margin: 16px auto 0
  overflow: hidden
  border-radius: 16px
  background: #1c2622
  touch-action: none
  cursor: grab
  &.grabbing
    cursor: grabbing

.photo
  position: absolute
  left: 50%
  top: 50%
  max-width: none
  transform-origin: center center
  user-select: none
  pointer-events: none

.shade
  position: absolute
  inset: 0
  border-radius: 50%
  box-shadow: 0 0 0 999px rgba(0, 0, 0, 0.5)
  border: 2px solid rgba(#fff, 0.92)
  pointer-events: none

.hint
  margin-top: 12px
  text-align: center
  color: $color_muted
  font-size: 0.82rem

.preview
  display: flex
  flex-direction: column
  align-items: center
  gap: 8px
  margin-top: 16px
  p
    color: $color_muted
    font-size: 0.82rem
    font-weight: $font_weight_medium
  canvas
    width: 112px
    height: 112px
    border-radius: 50%
    border: 4px solid #fff
    box-shadow: 0 0 0 3px rgba($color_primary, 0.85)

.zoom
  display: flex
  align-items: center
  gap: 12px
  margin-top: 16px
  span
    flex-shrink: 0
    color: $color_muted
    font-size: 0.85rem
  input
    flex: 1
    accent-color: $color_primary

.actions
  display: flex
  justify-content: center
  gap: 10px
  margin-top: 18px

button
  padding: 8px 18px
  border: none
  border-radius: 999px
  font-weight: $font_weight_semibold
  cursor: pointer
  +press_primary

button.ghost,
button.ghost:disabled
  background: $color_surface
  color: $color_ink
  border: 1px solid $color_primary
  opacity: 1
button.ghost:hover:not(:disabled),
button.ghost:active:not(:disabled)
  background: $color_soft
  color: $color_ink
  box-shadow: inset 0 0 0 1px $color_primary

.error
  margin-top: 12px
  padding: 8px 12px
  text-align: center
  +status_error
  font-size: 0.85rem
</style>
