<template lang="pug">
.group-creator(@click.self="close")
  .panel
    .panel__bar
      button.icon-button(type="button" aria-label="關閉" @click="close")
        svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.75" stroke-linecap="round")
      h2 新增群組
      button.icon-button(type="button" aria-label="建立" :disabled="!canSubmit" @click="submit")
        svg(viewBox="0 0 24 24" fill="none" aria-hidden="true")
          path(d="M5.5 12.4l4.2 4.2L18.6 7.6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round")
    label.field
      span 名稱
      input(v-model="name" type="text" maxlength="40" placeholder="群組名稱" @keydown.enter.prevent="submit")
    .members
      p.members__title 成員
      p.members__hint 你會自動加入這個群組
      .members__list(v-if="friends?.length")
        button.member(
          v-for="friend in friends"
          :key="friend.id"
          type="button"
          :class="{ selected: selectedIds.includes(friend.id) }"
          @click="toggleMember(friend.id)"
        )
          img(:src="friend.avatar || '/avatars/default.png'" alt="")
          span {{ friend.displayName }}
      p.members__empty(v-else) 目前沒有朋友可以加入
    p.error(v-if="errorMessage") {{ errorMessage }}
</template>

<script setup lang="ts">
import { postGroup } from '@/utils/api'
import { useUserDataStore } from '@/store/userData'

const emit = defineEmits<{ close: [] }>()

const userDataStore = useUserDataStore()
const { friends } = storeToRefs(userDataStore)
const name = ref('')
const selectedIds = ref<string[]>([])
const errorMessage = ref('')
const isSaving = ref(false)

const canSubmit = computed(() => name.value.trim().length > 0 && !isSaving.value)

const close = () => {
  if (isSaving.value) return
  emit('close')
}

const toggleMember = (id: string) => {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter(memberId => memberId !== id)
    : [...selectedIds.value, id]
}

const submit = async () => {
  if (!canSubmit.value) return
  isSaving.value = true
  errorMessage.value = ''
  try {
    const group = await postGroup({
      name: name.value.trim(),
      memberIds: selectedIds.value
    })
    userDataStore.addGroup(group)
    emit('close')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '建立群組失敗'
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped lang="sass">
.group-creator
  position: fixed
  inset: 0
  z-index: 1000
  display: flex
  align-items: center
  justify-content: center
  padding: 24px
  background: rgba(18, 28, 24, 0.48)

.panel
  width: min(440px, 100%)
  max-height: min(640px, calc(100vh - 48px))
  overflow: auto
  background: #fff
  border-radius: 22px
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.28)
  padding: 8px 20px 24px

.panel__bar
  display: flex
  align-items: center
  justify-content: space-between
  min-height: 48px
  margin-bottom: 8px
  h2
    font-size: 1.05rem
    font-weight: $font_weight_semibold
    color: $color_ink

.icon-button
  width: 32px
  height: 32px
  display: flex
  align-items: center
  justify-content: center
  border: none
  background: transparent
  color: $color_dark
  cursor: pointer
  svg
    width: 22px
    height: 22px
  &:disabled
    background: $color_soft
    color: $color_ink
    opacity: 1
    cursor: default

.field
  display: flex
  flex-direction: column
  gap: 8px
  span
    color: $color_muted
    font-size: 0.85rem
    font-weight: $font_weight_medium
  input
    width: 100%
    font-size: 1.15rem
    font-weight: $font_weight_semibold
    color: $color_ink
    border-bottom: 1px solid $color_line
    padding: 8px 0
    &::placeholder
      color: $color_text
      font-weight: $font_weight_regular

.members
  margin-top: 22px
  &__title
    color: $color_ink
    font-weight: $font_weight_semibold
  &__hint, &__empty
    margin-top: 4px
    color: $color_muted
    font-size: 0.85rem
  &__list
    display: flex
    flex-wrap: wrap
    gap: 8px
    margin-top: 12px

.member
  display: inline-flex
  align-items: center
  gap: 8px
  padding: 4px 12px 4px 4px
  border: 1px solid $color_line
  border-radius: 999px
  background: #f7faf8
  color: $color_ink
  cursor: pointer
  img
    width: 24px
    height: 24px
    border-radius: 50%
    object-fit: cover
  span
    font-size: 0.88rem
    font-weight: $font_weight_medium
  &.selected
    border-color: $color_primary
    background: $color_soft
    color: $color_ink

.error
  margin-top: 16px
  padding: 8px 12px
  font-size: 0.85rem
  +status_error
</style>
