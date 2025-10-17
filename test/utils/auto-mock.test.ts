import { describe, it, expect, vi } from "vitest";
import {
  createMockFunction,
  createAutoMockModule,
  createMockObject,
} from "../setup.js";

describe("Mock Utilities", () => {
  describe("createMockFunction", () => {
    it("should create a named mock function", () => {
      const mock = createMockFunction("testFunction");

      expect(vi.isMockFunction(mock)).toBe(true);
      expect(mock.getMockName()).toBe("testFunction");
    });

    it("should create a mock function with default name", () => {
      const mock = createMockFunction();

      expect(vi.isMockFunction(mock)).toBe(true);
      expect(mock.getMockName()).toBe("mockFunction");
    });

    it("should handle function calls", () => {
      const mock = createMockFunction("testFn");

      mock("arg1", "arg2");
      expect(mock).toHaveBeenCalledWith("arg1", "arg2");
    });
  });

  describe("createMockObject", () => {
    it("should automatically mock any accessed property", () => {
      const mock = createMockObject("testObject");

      // Properties should be functions that can be called
      expect(typeof mock.method1).toBe("function");
      expect(typeof mock.method2).toBe("function");
      expect(typeof mock.property).toBe("function");

      // Mock names include the object path
      expect(mock.method1.getMockName()).toBe("testObject.method1");
      expect(mock.method2.getMockName()).toBe("testObject.method2");
      expect(mock.property.getMockName()).toBe("testObject.property");

      // Should be able to call the mocked properties
      mock.method1("arg1");
      expect(mock.method1).toHaveBeenCalledWith("arg1");
    });

    it("should create nested mock properties automatically", () => {
      const mock = createMockObject("service");

      // Nested properties should be functions
      expect(typeof mock.user.create).toBe("function");
      expect(typeof mock.user.update).toBe("function");
      expect(mock.user.create.getMockName()).toBe("service.user.create");
      
      // Should be able to call nested mocked properties
      mock.user.create("userData");
      expect(mock.user.create).toHaveBeenCalledWith("userData");
    });

    it("should work as a function when called", () => {
      const mock = createMockObject("mockFn");

      // The mock object itself is also a function
      mock("arg1", "arg2");
      expect(mock).toHaveBeenCalledWith("arg1", "arg2");
    });
  });

  describe("createAutoMockModule", () => {
    it("should create a module mock with ESM structure", () => {
      const mockModule = createAutoMockModule();

      expect(mockModule.__esModule).toBe(true);
      expect(vi.isMockFunction(mockModule.default)).toBe(true);
      expect(mockModule.default.getMockName()).toBe("default");
    });

    it("should demonstrate usage pattern for vi.mock", () => {
      // This shows how to use createAutoMockModule with vi.mock
      // Example usage in test files:
      // vi.mock('../services/deckService', () => createAutoMockModule())

      const mockFactory = () => createAutoMockModule();
      const result = mockFactory();

      expect(result.__esModule).toBe(true);
      expect(vi.isMockFunction(result.default)).toBe(true);
    });
  });

  describe("Global UUID mock", () => {
    it("should have uuid module mocked globally", async () => {
      // Import uuid to test global mock
      const { v4, v1 } = await import("uuid");

      expect(vi.isMockFunction(v4)).toBe(true);
      expect(vi.isMockFunction(v1)).toBe(true);

      // Test mock return values
      expect(v4()).toBe("mock-uuid-v4");
      expect(v1()).toBe("mock-uuid-v1");
    });
  });
});
