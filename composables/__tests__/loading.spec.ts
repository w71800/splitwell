import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { runWithLoading } from '@/composables/loading'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('runWithLoading', () => {
  it('keeps a fast task on screen for the minimum time', async () => {
    const isLoading = ref(false)
    let done = false
    const running = runWithLoading(isLoading, async () => 'ok', 600).then((value) => {
      done = true
      return value
    })

    expect(isLoading.value).toBe(true)
    await vi.advanceTimersByTimeAsync(599)
    expect(isLoading.value).toBe(true)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(isLoading.value).toBe(false)
    await expect(running).resolves.toBe('ok')
  })

  it('closes right away when the task already took longer than the minimum', async () => {
    const isLoading = ref(false)
    const running = runWithLoading(isLoading, () => new Promise(resolve => setTimeout(resolve, 1000)), 600)

    await vi.advanceTimersByTimeAsync(1000)
    await running
    expect(isLoading.value).toBe(false)
  })

  it('closes and rethrows when the task fails', async () => {
    const isLoading = ref(false)
    const running = runWithLoading(isLoading, async () => {
      throw new Error('boom')
    }, 600)
    const assertion = expect(running).rejects.toThrow('boom')

    await vi.advanceTimersByTimeAsync(600)
    await assertion
    expect(isLoading.value).toBe(false)
  })
})
