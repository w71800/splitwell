<template lang="pug">
.layout
  SearchInput(
    v-show="!isSpending"
    v-model:activeTags="activeTags"
    :class="{ 'box-shadow': isPageScrolled }"
    v-model:searchText="searchText"
  )
  SpendingRange(
    v-show="isSpending"
    :class="{ 'box-shadow': isPageScrolled }"
  )
  Navbar
  Editor
  main.records
    NuxtPage
</template>
  
<script setup lang="ts">
import { ref, provide, computed } from 'vue'
import SpendingRange from '@/components/SpendingRange.vue'
import { recordsActiveTags, recordsSearchText } from '@/composables/recordsFilter'

const route = useRoute()
const activeTags = recordsActiveTags
const isPageScrolled = ref(false)
const searchText = recordsSearchText
const isSpending = computed(() => route.path === '/records/spending')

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
