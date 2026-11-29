import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createAnswerSaver, type SaveStatus } from "./answer-saver"

describe("Unit: lib/answer-saver.ts", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const fast = { debounceMs: 100, retryDelayMs: () => 10 }

  it("debounces rapid changes into one save with the latest value", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const saver = createAnswerSaver<string>({ save, ...fast })

    saver.queue("q-1", "a")
    saver.queue("q-1", "ab")
    saver.queue("q-1", "abc")
    expect(save).not.toHaveBeenCalled()
    expect(saver.status()).toBe("saving")

    await vi.advanceTimersByTimeAsync(100)
    expect(save).toHaveBeenCalledTimes(1)
    expect(save).toHaveBeenCalledWith("q-1", "abc")
    expect(saver.status()).toBe("saved")
    expect(saver.pendingCount()).toBe(0)
  })

  it("saves each question once", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const saver = createAnswerSaver<string>({ save, ...fast })

    saver.queue("q-1", "a")
    saver.queue("q-2", "b")
    await vi.advanceTimersByTimeAsync(100)

    expect(save.mock.calls).toEqual([["q-1", "a"], ["q-2", "b"]])
  })

  it("retries a failed save and then succeeds", async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error("network")).mockRejectedValueOnce(new Error("network")).mockResolvedValue(undefined)
    const statuses: SaveStatus[] = []
    const saver = createAnswerSaver<string>({ save, ...fast, onStatus: (s) => statuses.push(s) })

    saver.queue("q-1", "a")
    await vi.advanceTimersByTimeAsync(200)

    expect(save).toHaveBeenCalledTimes(3)
    expect(saver.status()).toBe("saved")
    expect(statuses).not.toContain("error")
  })

  it("reports an error after the retries run out and keeps the answer", async () => {
    const save = vi.fn().mockRejectedValue(new Error("network"))
    const saver = createAnswerSaver<string>({ save, ...fast, maxRetries: 2 })

    saver.queue("q-1", "a")
    await vi.advanceTimersByTimeAsync(500)

    expect(save).toHaveBeenCalledTimes(3)
    expect(saver.status()).toBe("error")
    expect(saver.pendingCount()).toBe(1)
  })

  it("saves the kept answer when retried after recovering", async () => {
    const save = vi.fn().mockRejectedValue(new Error("offline"))
    const saver = createAnswerSaver<string>({ save, ...fast, maxRetries: 0 })

    saver.queue("q-1", "a")
    await vi.advanceTimersByTimeAsync(100)
    expect(saver.status()).toBe("error")

    save.mockResolvedValue(undefined)
    await expect(saver.retry()).resolves.toBe(true)
    expect(save).toHaveBeenLastCalledWith("q-1", "a")
    expect(saver.status()).toBe("saved")
  })

  it("does not retry a failure that cannot be fixed by retrying", async () => {
    const closed = new Error("SESSION_CLOSED")
    const save = vi.fn().mockRejectedValue(closed)
    const onStatus = vi.fn()
    const saver = createAnswerSaver<string>({ save, ...fast, isRetryable: () => false, onStatus })

    saver.queue("q-1", "a")
    await vi.advanceTimersByTimeAsync(100)

    expect(save).toHaveBeenCalledTimes(1)
    expect(onStatus).toHaveBeenLastCalledWith("error", closed)
  })

  it("flush sends pending answers immediately and reports success", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const saver = createAnswerSaver<string>({ save, ...fast })

    saver.queue("q-1", "a")
    await expect(saver.flush()).resolves.toBe(true)
    expect(save).toHaveBeenCalledTimes(1)

    // The debounce timer was cancelled, so nothing is sent twice.
    await vi.advanceTimersByTimeAsync(500)
    expect(save).toHaveBeenCalledTimes(1)
  })

  it("flush resolves false when an answer could not be saved", async () => {
    const save = vi.fn().mockRejectedValue(new Error("network"))
    const saver = createAnswerSaver<string>({ save, ...fast, maxRetries: 0 })

    saver.queue("q-1", "a")
    await expect(saver.flush()).resolves.toBe(false)
  })

  it("a change made while a save is in flight is saved afterwards, not lost", async () => {
    let release: () => void = () => {}
    const save = vi
      .fn()
      .mockImplementationOnce(() => new Promise<void>((resolve) => (release = resolve)))
      .mockResolvedValue(undefined)
    const saver = createAnswerSaver<string>({ save, ...fast })

    saver.queue("q-1", "first")
    await vi.advanceTimersByTimeAsync(100)
    saver.queue("q-1", "second")

    release()
    await vi.advanceTimersByTimeAsync(200)

    expect(save.mock.calls).toEqual([["q-1", "first"], ["q-1", "second"]])
    expect(saver.status()).toBe("saved")
  })

  it("ignores changes after dispose", async () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const saver = createAnswerSaver<string>({ save, ...fast })

    saver.dispose()
    saver.queue("q-1", "a")
    await vi.advanceTimersByTimeAsync(500)
    expect(save).not.toHaveBeenCalled()
  })
})
