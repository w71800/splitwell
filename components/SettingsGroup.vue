<template lang="pug">
.settings-group
  slot
</template>

<style scoped lang="sass">
.settings-group
  overflow: hidden
  border: 1px solid $color_line
  border-radius: 20px
  background: $color_surface
  :deep(.settings-row + .settings-row)
    &::before
      content: ''
      position: absolute
      top: 0
      left: 56px
      right: 16px
      height: 1px
      background: $color_line
</style>
