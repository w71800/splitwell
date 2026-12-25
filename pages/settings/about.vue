<template lang="pug">
.page
  section.panel
    BrandMark.mark(v-if="christmas" mode="static")
    img.mark(v-else src="/brand/mark-on-light.svg?v=a3-2" alt="")
    h1 {{ brandName }}
    p.tagline {{ brandTagline }}
    p.version 版本 {{ appVersion }}
</template>

<script setup lang="ts">
import { christmas } from '@/composables/season'
import { brandName, brandTagline } from '@/utils/brand'

const { appVersion } = useRuntimeConfig().public
</script>

<style scoped lang="sass">
.page
  width: min(100%, 420px)
  margin: 0 auto
  padding: 16px 0 108px

.panel
  display: flex
  flex-direction: column
  align-items: center
  padding: 36px 20px 28px
  border: 1px solid $color_line
  border-radius: 20px
  background: #fff
  text-align: center

.mark
  +block_size(72px)
  object-fit: contain

h1
  margin-top: 14px
  color: $color_ink
  font-size: 1.4rem
  font-weight: $font_weight_bold
  letter-spacing: 0.06em

.tagline
  margin-top: 6px
  color: $color_muted
  font-size: 0.9rem

.version
  margin-top: 20px
  padding: 4px 12px
  border-radius: 999px
  background: primary-alpha(0.1)
  color: $color_dark
  font-size: 0.85rem
  font-weight: $font_weight_semibold
  font-variant-numeric: tabular-nums

@media screen and (min-width: $layout_desktop)
  .page
    padding-bottom: 36px
</style>
