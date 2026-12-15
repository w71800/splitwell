<template lang="pug">
.layout
  SearchInput(
    v-model:activeTags="activeTags"
    :class="{ 'box-shadow': isPageScrolled }"
    v-model:searchText="searchText"
  )
  Navbar
  Editor
  main.records
    NuxtPage
</template>
  
<script setup lang="ts">
import { ref, provide } from 'vue'

const activeTags = ref<string[]>([])
const isPageScrolled = ref(false)
const searchText = ref<string>('')

provide('activeTags', activeTags)
provide('searchText', searchText)

const handleScroll = () => {
  isPageScrolled.value = window.scrollY > 0
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>
