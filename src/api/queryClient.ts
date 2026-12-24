import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

const THIRTY_MINUTES = 30 * 60 * 1000;
const MAX_RETRIES = 2;
const TOO_MANY_REQUESTS = 429;

export function shouldRetry(failureCount: number, error: Error): boolean {
  const isPermanent =
    error instanceof ApiError && error.status < 500 && error.status !== TOO_MANY_REQUESTS;
  return !isPermanent && failureCount < MAX_RETRIES;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: THIRTY_MINUTES,
        // Unused data is dropped after 5 minutes by default, before it goes stale.
        gcTime: THIRTY_MINUTES,
        retry: shouldRetry,
      },
    },
  });
}
