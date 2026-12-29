<template lang="pug">
svg.ui-icon(
  :class="{ festive: !!decoration }"
  viewBox="0 0 24 24"
  width="24"
  height="24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.9"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
)
  path(v-if="name === 'wallet'" d="M20 12V8a1 1 0 0 0-1-1H4.8a2 2 0 0 1 0-4H18a1 1 0 0 1 1 1v3M2.8 5v14a2 2 0 0 0 2 2H19a1.5 1.5 0 0 0 1.5-1.5V16M21.5 12h-4a2 2 0 0 0 0 4h4Z")
  path(v-else-if="name === 'receipt'" d="M4.5 21V6a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v15L17 19l-2.5 2-2.5-2-2.5 2L7 19Z M9.5 9h5M9.5 13h3")
  template(v-else-if="name === 'members'")
    circle(cx="8" cy="7.5" r="3.5")
    circle(cx="17.5" cy="8" r="3")
    path(d="M2 20v-.5a6 5.5 0 0 1 12 0v.5M16.5 14h.5a5.5 5 0 0 1 5.5 5")
  template(v-else-if="name === 'settings'")
    path(d="M9.5 4.1a2.6 2.6 0 0 1 5 0q.5 1.6 2.3 1.3a2.6 2.6 0 0 1 2.5 4.4q-1.7 2.2 0 4.4a2.6 2.6 0 0 1-2.5 4.4q-1.8-.3-2.3 1.3a2.6 2.6 0 0 1-5 0q-.5-1.6-2.3-1.3a2.6 2.6 0 0 1-2.5-4.4q1.7-2.2 0-4.4a2.6 2.6 0 0 1 2.5-4.4q1.8.3 2.3-1.3Z")
    circle(cx="12" cy="12" r="2.8")
  path(v-else-if="name === 'trash'" d="M3.5 6.5h17M9 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M5.5 6.5l.9 12.6a2 2 0 0 0 2 1.9h7.2a2 2 0 0 0 2-1.9l.9-12.6M10 10.5l.2 6.5m3.8-6.5-.2 6.5")
  template(v-else-if="name === 'group'")
    circle(cx="12" cy="10" r="3.1")
    path(d="M6.4 21v-.7a5.6 4.5 0 0 1 11.2 0v.7M7.4 8.4A2.8 2.8 0 1 1 8.5 4.5M2.5 16v-.6q0-3.8 4-3.8M16.6 8.4A2.8 2.8 0 1 0 15.5 4.5M21.5 16v-.6q0-3.8-4-3.8")
  template(v-else-if="name === 'member-add'")
    circle(cx="8.5" cy="7.5" r="3.8")
    path(d="M2 20v-.6a6.5 5.6 0 0 1 11.2-3.9")
    path(d="M16 16.5h6m-3-3v6")
  template(v-else-if="name === 'group-add'")
    circle(cx="9" cy="10" r="3")
    path(d="M3.5 21v-.6a5.5 4.6 0 0 1 10.7-1.5M4.4 8.3A2.7 2.7 0 1 1 5.6 4.4M1.6 15q0-3.2 2.8-3.2M13.6 8.3A2.7 2.7 0 1 0 12.4 4.4")
    path(d="M16 16.5h6m-3-3v6")
  path(v-else-if="name === 'bell'" d="M12 2.5V4M5.5 10.5a6.5 6.5 0 0 1 13 0c0 3.3.8 4.3 1.7 5.6.5.8 0 1.7-1 1.7H4.8c-1 0-1.5-.9-1-1.7.9-1.3 1.7-2.3 1.7-5.6ZM10 20.5q2 2.3 4 0")
  template(v-else-if="name === 'lock'")
    rect(x="4.5" y="10" width="15" height="11" rx="2.8")
    path(d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10M12 14.3v2.5")
  path(v-else-if="name === 'chevron-right'" d="M9 5.5 15.5 12 9 18.5")
  path(v-else-if="name === 'share'" d="M12 14V3M7.5 7.5 12 3l4.5 4.5M8 11H6.8A2.8 2.8 0 0 0 4 13.8v4.4A2.8 2.8 0 0 0 6.8 21h10.4a2.8 2.8 0 0 0 2.8-2.8v-4.4a2.8 2.8 0 0 0-2.8-2.8H16")
  template(v-else-if="name === 'copy'")
    rect(x="8" y="8" width="13" height="13" rx="2.8")
    path(d="M16 8V5.8A2.8 2.8 0 0 0 13.2 3H5.8A2.8 2.8 0 0 0 3 5.8v7.4A2.8 2.8 0 0 0 5.8 16H8")
  path(v-else-if="name === 'check'" d="M4.5 12.4 9.5 17.4 19.5 7.4")
  template(v-else-if="name === 'info'")
    circle(cx="12" cy="12" r="9")
    path(d="M12 11.3v5M12 7.7v.15")
  template(v-else-if="name === 'camera'")
    path(d="M8.6 4.8A2 2 0 0 1 10.3 4h3.4a2 2 0 0 1 1.7.8L17 7h1.7a2.8 2.8 0 0 1 2.8 2.8v7.4a2.8 2.8 0 0 1-2.8 2.8H5.3a2.8 2.8 0 0 1-2.8-2.8V9.8A2.8 2.8 0 0 1 5.3 7H7Z")
    circle(cx="12" cy="13" r="3.5")
  path(v-else-if="name === 'edit'" d="M4.1 15.4 15.6 3.9a2.5 2.5 0 0 1 3.5 0l1 1a2.5 2.5 0 0 1 0 3.5L8.6 19.9 3 21ZM13.5 6l4.5 4.5")
  path(v-else-if="name === 'close'" d="M6 6l12 12M18 6 6 18")
  path(v-else-if="name === 'alert-triangle'" d="M10.3 4.2a2 2 0 0 1 3.4 0l8 13.8a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3ZM12 9v4.5M12 17v.1")
  template(v-else-if="name === 'palette'")
    path(d="M21.5 11.5C21.5 6.4 17.3 2.5 12 2.5a9.5 9.5 0 0 0 0 19c1.9 0 2.9-1.8 2-3.3a2.2 2.2 0 0 1 1.9-3.4h2.3c2 0 3.3-1.3 3.3-3.3Z")
    g(fill="currentColor" stroke="none")
      circle(cx="6.6" cy="12" r="1.35")
      circle(cx="8.4" cy="8" r="1.35")
      circle(cx="12.8" cy="6.6" r="1.35")
      circle(cx="17" cy="9.6" r="1.35")
  path(v-else-if="name === 'alert-circle'" d="M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18ZM12 7.5v5M12 16v.1")
  template(v-else-if="name === 'search'")
    circle(cx="11" cy="11" r="6.5")
    path(d="m20 20-3.8-3.8")
  image(v-if="decoration" :href="'/brand/christmas/' + decoration.file + '.svg'" :x="decoration.x" :y="decoration.y" :width="decoration.w" :height="decoration.h" :transform="decoration.transform" pointer-events="none")
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { christmas } from '@/composables/season'

export type UiIconName = 'wallet' | 'receipt' | 'members' | 'settings' | 'trash' | 'group' | 'member-add' | 'group-add' | 'bell' | 'lock' | 'chevron-right' | 'share' | 'copy' | 'check' | 'info' | 'camera' | 'edit' | 'close' | 'alert-triangle' | 'alert-circle' | 'palette' | 'search'

const props = defineProps<{
  name: UiIconName
  festive?: boolean
}>()

const decoration = computed(() => {
  if (!props.festive || !christmas.value) return undefined
  switch (props.name) {
    case 'members': return { file: 'antlers', x: -1, y: -3, w: 18, h: 9, transform: undefined }
    case 'group': return { file: 'hat', x: 14, y: -4.2, w: 12, h: 8, transform: 'rotate(12 18 3)' }
    case 'receipt': return { file: 'holly', x: 10.5, y: -3.4, w: 17, h: 13 }
    case 'bell': return { file: 'bow', x: 4, y: -3, w: 16, h: 11 }
  }
})
</script>

<style scoped lang="sass">
.ui-icon
  display: block
  width: 100%
  height: 100%
  &.festive
    overflow: visible
</style>
