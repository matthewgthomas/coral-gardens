import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export interface PageHealthMonitor {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
  rootEscapeRequests: string[];
  assertClean: (contextLabel?: string) => void;
}

export function attachPageHealthMonitor(page: Page): PageHealthMonitor {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedResponses: string[] = [];
  const rootEscapeRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.stack || err.message || String(err));
  });

  page.on('response', (res) => {
    const url = res.url();
    const status = res.status();
    if (url.startsWith('data:') || url.startsWith('blob:')) return;

    try {
      const parsed = new URL(url);
      if (
        (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') &&
        !parsed.pathname.startsWith('/coral-gardens') &&
        parsed.pathname !== '/__health'
      ) {
        rootEscapeRequests.push(`${status} ${parsed.pathname}`);
      }
    } catch {
      // ignore malformed URLs
    }

    if (status >= 400) {
      failedResponses.push(`${status} ${url}`);
    }
  });

  return {
    consoleErrors,
    pageErrors,
    failedResponses,
    rootEscapeRequests,
    assertClean(contextLabel = 'page') {
      expect(pageErrors, `Unexpected pageerror on ${contextLabel}`).toEqual([]);
      expect(consoleErrors, `Unexpected console.error on ${contextLabel}`).toEqual([]);
      expect(failedResponses, `Unexpected >=400 HTTP responses on ${contextLabel}`).toEqual([]);
      expect(
        rootEscapeRequests,
        `Requests escaped /coral-gardens/ base path on ${contextLabel}`,
      ).toEqual([]);
    },
  };
}
