import { vi } from 'vitest'

// Global test setup for London TDD approach
// This file is automatically loaded by Vitest before running tests


function makeAutoMockProxy(path: string[] = []): any {
  const fn = vi.fn().mockName(path.join('.') || '<root>')

  return new Proxy(fn, {
    get(target, prop) {
      if (prop === 'mock') return target.mock
      if (prop === 'toString') return () => `<AutoMock:${path.join('.')}>`
      return makeAutoMockProxy([...path, String(prop)])
    },
    apply(target, _thisArg, argList) {
      return target(...argList)
    },
  })
}

/**
 * Automatically replaces every named export of a module with a deep mock proxy.
 */
export function autoMockModule(path: string) {
  vi.mock(path, async () => {
    const actual = await vi.importActual<any>(path).catch(() => ({}))
    const mocked: Record<string, any> = { __esModule: true }

    for (const key of Object.keys(actual)) {
      mocked[key] = makeAutoMockProxy([key])
    }

    return mocked
  })
}

// Global mock configuration for consistent behavior
vi.mock('uuid', () => ({
  v4: vi.fn(() => 'mock-uuid-v4'),
  v1: vi.fn(() => 'mock-uuid-v1')
}))