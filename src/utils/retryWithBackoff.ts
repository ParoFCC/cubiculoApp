/**
 * Retry a function with exponential backoff.
 * Useful for critical endpoints (login, dashboard).
 * Do NOT use for: uploads, logout, or any endpoint with side effects.
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: unknown) => void;
  } = {},
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, maxDelay = 10000, onRetry } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries) {
        const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
        const jitter = delay * (0.5 + Math.random() * 0.5); // 50-100% of delay
        console.log(
          `[Retry] Attempt ${attempt + 1}/${maxRetries} failed, retrying in ${Math.round(jitter)}ms`,
        );

        if (onRetry) {
          onRetry(attempt + 1, error);
        }

        await new Promise((resolve) => setTimeout(resolve, jitter));
      }
    }
  }

  console.log(`[Retry] All ${maxRetries} retries exhausted`);
  throw lastError;
}

/**
 * Simple delay utility
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
