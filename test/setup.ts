/* eslint-disable @typescript-eslint/no-explicit-any */
import { vi } from "vitest";

// Global test setup for London TDD approach
// This file is automatically loaded by Vitest before running tests

type MockProxy = ReturnType<typeof vi.fn> & Record<string, any>;

function makeAutoMockProxy(path: string[] = []): MockProxy {
  const pathKey = path.join(".");
  const fn = vi.fn().mockName(pathKey || "<root>");

  // Cache nested mocks to maintain consistency
  const nestedMocks = new Map<string, MockProxy>();

  return new Proxy(fn as MockProxy, {
    get(target, prop) {
      // Expose mock-related properties so vi.isMockFunction works
      if (prop === "mock") return target.mock;
      if (prop === "getMockName") return target.getMockName.bind(target);
      if (prop === "mockImplementation")
        return target.mockImplementation.bind(target);
      if (prop === "mockReturnValue")
        return target.mockReturnValue.bind(target);
      if (prop === "mockResolvedValue")
        return target.mockResolvedValue.bind(target);
      if (prop === "mockRejectedValue")
        return target.mockRejectedValue.bind(target);
      if (prop === "toString") return () => `<AutoMock:${pathKey}>`;

      // For any other property, create or return cached nested mock
      const propKey = String(prop);
      if (!nestedMocks.has(propKey)) {
        nestedMocks.set(propKey, makeAutoMockProxy([...path, propKey]));
      }
      return nestedMocks.get(propKey);
    },
    apply(target, _thisArg, argList) {
      return target(...argList);
    },
  });
}

/**
 * Creates a named mock function for testing
 */
export function createMockFunction(name: string = "mockFunction") {
  return vi.fn().mockName(name);
}

/**
 * Creates a mock object that automatically mocks any accessed property using proxies
 */
export function createMockObject(name: string = "mockObject") {
  return makeAutoMockProxy([name]);
}

/**
 * Creates an auto-mock module structure for use with vi.mock
 */
export function createAutoMockModule() {
  return {
    __esModule: true,
    default: vi.fn().mockName("default"),
  };
}

/**
 * Creates a factory function for auto-mocking modules
 * This is the primary function for London TDD approach
 * 
 * Usage in test files (at the top level, before describe blocks):
 * vi.mock('../services/deckService', autoMockModule('../services/deckService'))
 */
export function autoMockModule(modulePath: string) {
  return async () => {
    try {
      const actual = await vi.importActual<any>(modulePath);
      const mockModule: Record<string, any> = { __esModule: true };
      
      // Mock all named exports
      for (const key in actual) {
        if (key !== "__esModule") {
          mockModule[key] = makeAutoMockProxy([`${modulePath}.${key}`]);
        }
      }
      
      // Ensure default export is mocked
      if (!mockModule.default) {
        mockModule.default = makeAutoMockProxy([`${modulePath}.default`]);
      }
      
      return mockModule;
    } catch {
      // If module doesn't exist or can't be imported, create a basic mock
      return {
        __esModule: true,
        default: makeAutoMockProxy([`${modulePath}.default`]),
      };
    }
  };
}

// Global mock configuration for consistent behavior
vi.mock("uuid", () => ({
  v4: vi.fn(() => "mock-uuid-v4"),
  v1: vi.fn(() => "mock-uuid-v1"),
}));
