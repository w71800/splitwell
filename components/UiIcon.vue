<template lang="pug">
svg.ui-icon(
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
  path(v-else-if="name === 'bell'" d="M6 9.5a6 6 0 0 1 12 0c0 4.2 1.6 6 2.5 7h-17c.9-1 2.5-2.8 2.5-7ZM10 20a2.2 2.2 0 0 0 4 0")
  template(v-else-if="name === 'lock'")
    rect(x="4.5" y="10.5" width="15" height="10.5" rx="2.5")
    path(d="M8 10.5v-3a4 4 0 0 1 8 0v3M12 14.8v2.4")
  path(v-else-if="name === 'chevron-right'" d="M9.5 5.5 16 12l-6.5 6.5")
  path(v-else-if="name === 'share'" d="M12 3.5v11M7.5 8 12 3.5 16.5 8M8 11.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-2-2H16")
  template(v-else-if="name === 'copy'")
    rect(x="8.5" y="8.5" width="12" height="12" rx="2.5")
    path(d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5")
  path(v-else-if="name === 'check'" d="M5.5 12.4l4.2 4.2L18.6 7.6")
  template(v-else-if="name === 'info'")
    circle(cx="12" cy="12" r="9")
    path(d="M12 11v5.5M12 7.6v.1")
</template>

<script setup lang="ts">
export type UiIconName = 'wallet' | 'receipt' | 'members' | 'settings' | 'trash' | 'group' | 'member-add' | 'group-add' | 'bell' | 'lock' | 'chevron-right' | 'share' | 'copy' | 'check' | 'info'

defineProps<{
  name: UiIconName
}>()
</script>

<style scoped lang="sass">
.ui-icon
  display: block
  width: 100%
  height: 100%
</style>
