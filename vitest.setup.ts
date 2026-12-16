import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  // node 環境のテストには window がない
  if (typeof window !== 'undefined') window.localStorage.clear();
});
