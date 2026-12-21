import { shareInvite } from '@/utils/invite'
import { useSideNotification } from '@/utils/composable'

export default function useInviteShare() {
  const showNotification = useSideNotification()

  return async () => {
    try {
      const result = await shareInvite()
      if (result === 'copied') showNotification('success', '邀請連結已複製，貼給朋友就可以了')
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : '無法分享邀請')
    }
  }
}
