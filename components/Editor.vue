<!-- 
  @todo: 
  - 目前都是做空的新增資料，但要能夠接到在如果要編輯某個紀錄時的整包資料，且在編輯時，topbar 要為「編輯紀錄」
  - 要接測試資料進來
-->

<template lang="pug">
.editor(v-if="editorStore.isInitialized" :class="{ 'showing': isEditorShowing }" :style="{ height: editorHeight }")
  //- container 不動，改變的是 contents 的位置
  //- todo: 但想要把滾動的結構改成 container
  .scroll-container 
    .scroll-contents(:class="{ 'scrolled': isEditorScrolled }")
      EditorLeft
      EditorRight
</template>


<script setup lang="ts">
import { ref, provide } from 'vue'
import { useEditorStore } from '@/store/editor'

const editorStore = useEditorStore()

const { isEditorShowing, isEditorScrolled } = storeToRefs(editorStore)
const editorHeight = ref('100vh')

provide('isEditorScrolled', isEditorScrolled)

const scrollHandler = () => {
  isEditorScrolled.value = !isEditorScrolled.value
}

const setEditorHeight = () => {
  const vh = window.innerHeight * 0.01
  editorHeight.value = `${vh * 100}px`
}

onMounted(() => {
  setEditorHeight()
  window.addEventListener('resize', setEditorHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', setEditorHeight)
})
</script>


<style scoped lang="sass">
.editor
  position: fixed
  left: 0
  right: 0
  top: 0
  background-color: #fff
  pointer-events: none
  overflow: hidden
.scroll-container
  height: 100%
.scroll-contents
  width: 200%
  height: 100%
  display: flex


.editor
  transition: transform 0.3s ease-in-out, background-color 0.3s ease
  transform: translateY(100%)
  &.showing
    transform: translateY(0)
    pointer-events: auto
.scroll-contents
  transition: left 0.3s ease-in-out
  left: 0%
  &.scrolled
    left: -100%

:deep(.topbar)
  border-bottom: 1px solid $color_line
  background: #fff

@media screen and (min-width: $layout_desktop)
  .editor
    display: flex
    align-items: center
    justify-content: center
    background-color: transparent
    transform: none
    opacity: 0
    visibility: hidden
    transition: none
    :deep(*)
      pointer-events: none
    &.showing
      transform: none
      opacity: 1
      visibility: visible
      :deep(*)
        pointer-events: auto
      background-color: rgba(18, 28, 24, 0.48)
      backdrop-filter: blur(8px)
      -webkit-backdrop-filter: blur(8px)
  .scroll-container
    width: #{"min(680px, calc(100vw - 80px))"}
    height: #{"min(860px, calc(100vh - 72px))"}
    border-radius: 22px
    overflow: hidden
    background: #fff
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.28)
  .scroll-contents
    background: #fff
</style>
