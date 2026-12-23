<template lang="pug">
.snow(v-if="christmas && snowEnabled" :class="{ ledger }" aria-hidden="true")
  .field
    i(v-for="i in (ledger ? 36 : 20)" :key="i" :style="{ left: (ledger ? (i * 37) % 100 : i % 2 ? 1 + i : 99 - i) + '%', animationDelay: -i * 0.73 + 's', animationDuration: 6 + i % 5 + 's' }")
</template>
<script setup lang="ts">
import { christmas, snowEnabled } from '@/composables/season'
defineProps<{ ledger?: boolean }>()
</script>
<style scoped lang="sass">
.snow
  position: absolute
  inset: 0
  overflow: clip
  pointer-events: none
  &.ledger
    .field
      position: sticky
      top: 0
      height: 100dvh
      max-height: 100%
    i
      opacity: .16
  .field
    height: 100%
    container-type: size
    overflow: hidden
  i
    position: absolute
    top: -8px
    width: 5px
    height: 5px
    border-radius: 50%
    background: var(--sw-primary)
    opacity: .22
    animation: drift linear infinite
    &:nth-child(3n)
      width: 3px
      height: 3px
  @media (prefers-reduced-motion: reduce)
    display: none
@keyframes drift
  50%
    transform: translate(9px, 52cqh)
  to
    transform: translate(-4px, calc(100cqh + 16px))
</style>
