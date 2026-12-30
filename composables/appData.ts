import { inject, type Ref } from 'vue'
import type { AppDataStatus } from '@/utils/notFound'

export const appDataStatusKey = 'appDataStatus'

export default function useAppDataStatus() {
  return inject(appDataStatusKey) as Ref<AppDataStatus>
}
