<!-- 
  @todo 
  - 將 friends 和 groups 的頁面合併為一個共用的 layout
-->

<template lang="pug">
.layout
  Topbar(v-if="isTopbarActive" :config="config")
  Navbar
  Editor
  //- 加入要插在 NuxtPage 中的頁面
  main
    NuxtPage 
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, onBeforeRouteUpdate } from 'vue-router'
import configMapper from '@/utils/topbarConfig'

const route = useRoute()
const TOPBAR_ROOTS = ['groups', 'friends', 'records', 'notifications', 'admin', 'settings']
const LIST_WITHOUT_TOPBAR = ['friends', 'groups', 'settings']

const checkTopbarActive = (path: string): boolean => {
  const parts = path.split('/')
  const root = parts[1] ?? ''
  if (!TOPBAR_ROOTS.includes(root)) return false
  return !(LIST_WITHOUT_TOPBAR.includes(root) && parts.length === 2)
}

const isTopbarActive = ref(checkTopbarActive(route.path))
const config = computed(() => configMapper[route.path.split('/')[1] as keyof typeof configMapper])





watch(() => route.path, (toPath) => {
  isTopbarActive.value = checkTopbarActive(toPath)
})
</script>