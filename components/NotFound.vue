<template lang="pug">
section.not-found(:class="{ 'not-found--standalone': standalone }" role="status")
  BrandMark.not-found__mark(mode="static")
  p.not-found__code {{ code }}
  .not-found__icon
    UiIcon(:name="icon")
  h1.not-found__title {{ title }}
  p.not-found__description {{ description }}
  .not-found__actions
    button.not-found__button(type="button" @click="handlePrimary")
      Button(themeColor="primary") {{ action }}
    button.not-found__button(
      v-if="secondaryAction"
      type="button"
      @click="handleSecondary"
    )
      Button(themeColor="secondary") {{ secondaryAction }}
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BrandMark from '@/components/BrandMark.vue'
import Button from '@/components/Button.vue'
import UiIcon from '@/components/UiIcon.vue'
import {
  errorPageCopy,
  loadErrorCopy,
  notFoundCopy,
  type NotFoundKind
} from '@/utils/notFound'

const props = withDefaults(defineProps<{
  kind: NotFoundKind | 'load-error' | 'error'
  statusCode?: number
  standalone?: boolean
  clearErrorOnNavigate?: boolean
}>(), {
  standalone: false,
  clearErrorOnNavigate: false
})

const emit = defineEmits<{
  retry: []
}>()

const copy = computed(() => {
  if (props.kind === 'load-error') {
    return {
      code: '',
      title: loadErrorCopy.title,
      description: loadErrorCopy.description,
      action: loadErrorCopy.action,
      to: '/records',
      icon: loadErrorCopy.icon
    }
  }
  if (props.kind === 'error') return errorPageCopy(props.statusCode)
  return {
    code: '404',
    ...notFoundCopy[props.kind]
  }
})

const code = computed(() => copy.value.code)
const title = computed(() => copy.value.title)
const description = computed(() => copy.value.description)
const action = computed(() => copy.value.action)
const icon = computed(() => copy.value.icon)
const secondaryAction = computed(() => props.kind === 'error' && props.statusCode !== 404 ? '再試一次' : '')

const handlePrimary = async () => {
  if (props.kind === 'load-error') {
    emit('retry')
    return
  }
  if (props.clearErrorOnNavigate) {
    await clearError({ redirect: copy.value.to })
    return
  }
  await navigateTo(copy.value.to)
}

const handleSecondary = async () => {
  if (props.clearErrorOnNavigate) {
    await clearError()
    return
  }
  emit('retry')
}
</script>

<style scoped lang="sass">
.not-found
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  min-height: calc(100dvh - 180px)
  padding: 32px 12px 96px
  text-align: center
  color: $color_ink

.not-found--standalone
  min-height: 100dvh
  padding: 48px 24px
  background: $color_canvas

.not-found__mark
  width: 80px
  height: 80px
  margin-bottom: 18px

.not-found__code
  margin: 0 0 14px
  color: $color_dark
  font-size: 2.4rem
  font-weight: $font_weight_bold
  letter-spacing: 0.08em
  line-height: 1

.not-found__icon
  display: flex
  align-items: center
  justify-content: center
  width: 56px
  height: 56px
  margin-bottom: 16px
  border-radius: 50%
  background: $color_soft
  color: $color_dark
  svg
    width: 28px
    height: 28px

.not-found__title
  margin: 0 0 10px
  font-size: 1.35rem
  font-weight: $font_weight_semibold
  letter-spacing: 0.01em

.not-found__description
  max-width: 22rem
  margin: 0 0 24px
  color: $color_dark
  font-size: 0.95rem
  font-weight: $font_weight_regular
  line-height: 1.6

.not-found__actions
  display: flex
  flex-direction: column
  align-items: center
  gap: 10px

.not-found__button
  padding: 0
  border: 0
  background: transparent
  cursor: pointer

@media screen and (min-width: $layout_desktop)
  .not-found
    min-height: calc(100% - 24px)
    padding: 48px 24px 40px
  .not-found--standalone
    min-height: 100dvh
</style>
