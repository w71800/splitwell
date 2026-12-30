<!-- 
  @todo 
  - 路由歷史紀錄，應該要用類似 stack 的結構來實作，或者直接從 pathList 來取得？
  - 之後如果使用 Editor 導入進來，要能夠顯示成文字按鈕。
-->

<template lang="pug">
.topbar
  .topbar__left(
    :class="{ locked: isSubmitting }"
    @click="methodsMapper[config.left?.method]"
  )
    NavigationButton(v-if="config.left" :option="config.left" class="left")
  .topbar__title
    .text {{ displayTitle }}
  .topbar__right(
    :class="{ locked: isSubmitting }"
    :aria-busy="isSubmitting"
    @click="methodsMapper[config.right?.method]"
  )
    NavigationButton(
      v-if="config.right && canUseRightAction"
      :option="config.right"
      :busy="isSubmitting && config.right.method === 'submit'"
      class="right"
    )
</template>

<script setup lang="ts">
import { ref, computed, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import configMapper, { childTitles, type Config } from '@/utils/topbarConfig'
import type { Record } from '@/types/types'
import { useRecordsStore } from '@/store/records'
import { useEditorStore } from '@/store/editor'
import * as api from '@/utils/api'
import { useToast } from '@/utils/composable'
import { normalizeTags } from '@/utils/utils'
import { deepClone } from '@/utils/clone'

const route = useRoute()
const router = useRouter()
const editorStore = useEditorStore()
const userRecordsStore = useRecordsStore()

const { id: editingRecordId } = route.params // NOTE: 這邊的 id 是從 records/:id 來的。但僅限從編輯模式才能抓到，從新增模式中是抓不到的。
const handleEditRecord = inject('handleEditRecord') as (record: Record) => void
const props = defineProps<Config>()

const { getRecordById, addRecord, updateRecord } = userRecordsStore
const { setRecord, loadDivisionsMapper, commitDivisions, prepareRecordForSubmit } = editorStore
const showToast = useToast()

const { record: currentRecord, editorMode, isEditorShowing, isEditorScrolled } = storeToRefs(editorStore)
const isSubmitting = ref(false)
const currentPath = ref(route.path)
const pathList = computed(() => currentPath.value.split("/"))
const previousPath = ref(
  pathList.value.length > 2 && pathList.value[1] !== 'records'
    ? `/${pathList.value[1]}`
    : '/records'
)

// 優先使用 props 以串接從父元件來的組態設定。若沒有的話，使用從路由對照取得的組態
const config = computed(() => {
  if (props.left) {
    return props
  } else {
    const rootPath = pathList.value[1]
    const temp = configMapper[rootPath as keyof typeof configMapper]
    if (pathList.value.length == 2) return { middle: temp.middle }
    const childTitle = childTitles[rootPath]?.[pathList.value[2]]
    return childTitle ? { ...temp, middle: childTitle } : temp
  }
})

const displayTitle = computed(() => {
  return config.value.middle 
  ? config.value.middle 
  : editorMode.value === 'add' 
    ? "新增"
    : "編輯"
})

const canUseRightAction = computed(() => {
  const right = 'right' in config.value ? config.value.right : undefined
  if (right?.method !== 'edit') return true
  const recordId = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  return Boolean(recordId && getRecordById(String(recordId)))
})


watch(() => route.path, (newPath, oldPath) => {
  currentPath.value = newPath
  previousPath.value = newPath.includes('records') ? oldPath : `/${pathList.value[1]}`
})

// todo: 調整命名，改成更易讀的方式。例如 back 是什麼東西 back？
const methodsMapper = {
  'back': async () => {
    try {
      await router.push(previousPath.value)
    } catch (error) {
      console.error(error)
    } 
  },
  'edit': () => {
    const record = getRecordById(editingRecordId as string)!
    editorMode.value = 'put'
    if (record) { 
      handleEditRecord(record)
      // 分帳草稿要接在編輯器的副本上，不能用列表裡的原始帳目
      loadDivisionsMapper(currentRecord.value)
    } else {
      console.error('Record not found')
    }
  },
  'close': () => {
    if (isSubmitting.value) return
    isEditorShowing.value = false
    setRecord()
    loadDivisionsMapper()
  },
  'submit': async () => {
    if (isSubmitting.value) return
    const splitError = prepareRecordForSubmit()
    if (splitError) {
      isEditorScrolled.value = true
      showToast('warning', splitError)
      return
    }
    currentRecord.value.participants.forEach(participant => {
      participant.tags = normalizeTags(participant.tags)
    })
    isSubmitting.value = true
    try {
      const mode = editorMode.value
      if (mode === 'add') {
        const created = await api.postRecord(currentRecord.value)
        await addRecord({
          ...deepClone(currentRecord.value),
          id: created.id,
          createdAt: created.createdAt
        })
        setTimeout(() => {
          router.push(`/records/${created.id}`)
          showToast('success', '已新增帳目')
        }, 500)
      } else {
        await api.updateRecord(currentRecord.value)
        await updateRecord(deepClone(currentRecord.value))
        showToast('success', '已儲存帳目')
      }
      isEditorShowing.value = false
      setRecord()
      loadDivisionsMapper()
    } catch (error) {
      console.error(error)
      showToast('error', '儲存失敗，請稍後再試')
    } finally {
      isSubmitting.value = false
    }
  },
  'scrollBack': () => {
    isEditorScrolled.value = false
  },
  'save': () => {
    const splitError = commitDivisions()
    if (splitError) {
      showToast('warning', splitError)
      return
    }
    isEditorScrolled.value = false
  }
}
</script>

<style lang="sass" scoped>
.topbar
  position: sticky
  top: 0
  background-color: rgba(#fff, 0.96)
  display: flex
  justify-content: space-between
  align-items: center
  min-height: 44px
  padding: 0 12px
  &__left, &__right
    min-width: 32px
    height: 32px
    flex-shrink: 0
    display: flex
    align-items: center
    cursor: pointer
  &__left, &__right
    &.locked
      cursor: default
  &__left
    justify-content: flex-start
    &.locked
      opacity: 0.4
  &__right
    justify-content: flex-end
  &__title
    padding: 6px 0px
    font-size: 1.05rem
    font-weight: $font_weight_semibold
    letter-spacing: 0.02em
    color: $color_ink
      
</style>