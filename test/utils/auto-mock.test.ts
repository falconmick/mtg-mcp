import { describe, it, expect, vi } from 'vitest'
import { createMockFunction, createAutoMockModule, createMockObject } from '../setup.js'

describe('Mock Utilities', () => {
  describe('createMockFunction', () => {
    it('should create a named mock function', () => {
      const mock = createMockFunction('testFunction')
      
      expect(vi.isMockFunction(mock)).toBe(true)
      expect(mock.getMockName()).toBe('testFunction')
    })

    it('should create a mock function with default name', () => {
      const mock = createMockFunction()
      
      expect(vi.isMockFunction(mock)).toBe(true)
      expect(mock.getMockName()).toBe('mockFunction')
    })

    it('should handle function calls', () => {
      const mock = createMockFunction('testFn')
      
      mock('arg1', 'arg2')
      expect(mock).toHaveBeenCalledWith('arg1', 'arg2')
    })
  })

  describe('createMockObject', () => {
    it('should create an object with mocked properties', () => {
      const mock = createMockObject(['method1', 'method2', 'property'])
      
      expect(vi.isMockFunction(mock.method1)).toBe(true)
      expect(vi.isMockFunction(mock.method2)).toBe(true)
      expect(vi.isMockFunction(mock.property)).toBe(true)
      
      expect(mock.method1.getMockName()).toBe('method1')
      expect(mock.method2.getMockName()).toBe('method2')
    })

    it('should create an empty object when no properties specified', () => {
      const mock = createMockObject()
      
      expect(Object.keys(mock)).toHaveLength(0)
    })
  })

  describe('createAutoMockModule', () => {
    it('should create a module mock with ESM structure', () => {
      const mockModule = createAutoMockModule()
      
      expect(mockModule.__esModule).toBe(true)
      expect(vi.isMockFunction(mockModule.default)).toBe(true)
      expect(mockModule.default.getMockName()).toBe('default')
    })
    
    it('should demonstrate usage pattern for vi.mock', () => {
      // This shows how to use createAutoMockModule with vi.mock
      // Example usage in test files:
      // vi.mock('../services/deckService', () => createAutoMockModule())
      
      const mockFactory = () => createAutoMockModule()
      const result = mockFactory()
      
      expect(result.__esModule).toBe(true)
      expect(vi.isMockFunction(result.default)).toBe(true)
    })
  })

  describe('Global UUID mock', () => {
    it('should have uuid module mocked globally', async () => {
      // Import uuid to test global mock
      const { v4, v1 } = await import('uuid')
      
      expect(vi.isMockFunction(v4)).toBe(true)
      expect(vi.isMockFunction(v1)).toBe(true)
      
      // Test mock return values
      expect(v4()).toBe('mock-uuid-v4')
      expect(v1()).toBe('mock-uuid-v1')
    })
  })
})