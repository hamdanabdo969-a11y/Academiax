/**
 * Saves exam answers in the background: debounced, one request at a time,
 * retried with backoff, and never losing the newest value for a question.
 * Framework-free so it can be unit-tested with fake timers.
 */

export type SaveStatus =
  /** Nothing has been queued yet. */
  | "idle"
  /** There are changes not yet confirmed by the server. */
  | "saving"
  /** Everything queued so far is stored. */
  | "saved"
  /** Retries were exhausted or the server refused; `retry()` tries again. */
  | "error";

export interface AnswerSaverOptions<V> {
  save: (questionId: string, value: V) => Promise<void>;
  /** Quiet period after the last change before sending. */
  debounceMs?: number;
  /** Attempts per answer after the first, for retryable failures. */
  maxRetries?: number;
  /** Delay before retry n (1-based). */
  retryDelayMs?: (attempt: number) => number;
  /** False for failures retrying cannot fix (session closed, signed out). */
  isRetryable?: (error: unknown) => boolean;
  onStatus?: (status: SaveStatus, error?: unknown) => void;
}

export interface AnswerSaver<V> {
  /** Records the latest value for a question and schedules a save. */
  queue(questionId: string, value: V): void;
  /** Saves everything pending now. Resolves true when nothing is left unsaved. */
  flush(): Promise<boolean>;
  /** Tries again after an error, e.g. when the browser comes back online. */
  retry(): Promise<boolean>;
  /** Number of answers not yet confirmed. */
  pendingCount(): number;
  status(): SaveStatus;
  /** Stops timers. Pending answers are dropped; call `flush()` first. */
  dispose(): void;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createAnswerSaver<V>(options: AnswerSaverOptions<V>): AnswerSaver<V> {
  const debounceMs = options.debounceMs ?? 600;
  const maxRetries = options.maxRetries ?? 3;
  const retryDelayMs = options.retryDelayMs ?? ((attempt: number) => Math.min(500 * 2 ** (attempt - 1), 4000));
  const isRetryable = options.isRetryable ?? (() => true);

  // Latest unsaved value per question. A newer value replaces an older one,
  // so typing quickly never queues a backlog of stale writes.
  const pending = new Map<string, V>();
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running: Promise<boolean> | null = null;
  let current: SaveStatus = "idle";
  let disposed = false;

  function setStatus(status: SaveStatus, error?: unknown) {
    current = status;
    options.onStatus?.(status, error);
  }

  async function saveOne(questionId: string, value: V): Promise<void> {
    for (let attempt = 0; ; attempt++) {
      try {
        await options.save(questionId, value);
        return;
      } catch (error) {
        if (disposed || attempt >= maxRetries || !isRetryable(error)) throw error;
        await wait(retryDelayMs(attempt + 1));
      }
    }
  }

  async function drain(): Promise<boolean> {
    while (pending.size > 0 && !disposed) {
      const [questionId, value] = pending.entries().next().value as [string, V];
      pending.delete(questionId);

      try {
        await saveOne(questionId, value);
      } catch (error) {
        // Keep the value for a later retry unless the user changed it meanwhile.
        if (!pending.has(questionId)) pending.set(questionId, value);
        setStatus("error", error);
        return false;
      }
    }

    if (!disposed) setStatus("saved");
    return pending.size === 0;
  }

  function run(): Promise<boolean> {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    // One drain at a time: a second caller waits for the first, then drains
    // whatever arrived in between.
    if (!running) {
      running = drain().finally(() => {
        running = null;
      });
      return running;
    }
    return running.then(() => (pending.size > 0 && !disposed ? run() : pending.size === 0));
  }

  return {
    queue(questionId, value) {
      if (disposed) return;
      pending.set(questionId, value);
      setStatus("saving");
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void run(), debounceMs);
    },
    flush: () => (pending.size === 0 && !running ? Promise.resolve(true) : run()),
    retry: () => {
      if (pending.size > 0) setStatus("saving");
      return run();
    },
    pendingCount: () => pending.size,
    status: () => current,
    dispose() {
      disposed = true;
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}
