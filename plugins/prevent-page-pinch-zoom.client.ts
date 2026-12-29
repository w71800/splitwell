import { installPreventPagePinchZoom, shouldGuardPagePinchZoom } from '@/utils/preventPagePinchZoom'

export default defineNuxtPlugin(() => {
  if (!shouldGuardPagePinchZoom()) return
  installPreventPagePinchZoom()
})
