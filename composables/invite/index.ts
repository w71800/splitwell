import { shareInvite } from '@/utils/invite'
import { useToast } from '@/utils/composable'

export default function useInviteShare() {
  const showToast = useToast()

  return async () => {
    try {
      const result = await shareInvite()
      if (result === 'copied') showToast('success', '邀請連結已複製，貼給朋友就可以了')
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : '無法分享邀請')
    }
  }
}
