import { ref } from 'vue'

// 帳目明細走 default layout，records layout 會卸載；篩選條件放在模組層才能在返回總表時還原。
export const recordsSearchText = ref('')
export const recordsActiveTags = ref<string[]>([])

export function resetRecordsFilter() {
  recordsSearchText.value = ''
  recordsActiveTags.value = []
}
