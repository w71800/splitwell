<template lang="pug">
NotFound(
  kind="error"
  :status-code="error?.statusCode"
  standalone
  clear-error-on-navigate
)
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import NotFound from '@/components/NotFound.vue'

defineProps<{
  error: NuxtError
}>()
</script>
