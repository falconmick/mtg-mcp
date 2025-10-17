import { describe, it, expect, vi } from 'vitest'
import type { 
  Command, 
  BusinessAuthContext, 
  MCPAuthContext,
  OkResult,
  FailedResult,
  UnauthorizedResult,
  NotFoundResult,
  ValidationErrorResult
} from '../../src/types/commands.js'

describe('Command Types', () => {
  describe('BusinessAuthContext', () => {
    it('should have all required authentication properties', () => {
      const context: BusinessAuthContext = {
        userId: 'user-123',
        userPermissions: ['read:decks', 'write:decks'],
        isAuthenticated: true,
        sessionId: 'session-456'
      }

      expect(context.userId).toBe('user-123')
      expect(context.isAuthenticated).toBe(true)
      expect(context.userPermissions).toContain('read:decks')
    })
  })

  describe('MCPAuthContext', () => {
    it('should have all required MCP properties', () => {
      const context: MCPAuthContext = {
        clientInfo: {
          name: 'test-client',
          version: '1.0.0'
        },
        serverCapabilities: ['tools', 'resources'],
        isValidMCPClient: true,
        connectionId: 'conn-789'
      }

      expect(context.clientInfo.name).toBe('test-client')
      expect(context.isValidMCPClient).toBe(true)
      expect(context.serverCapabilities).toContain('tools')
    })
  })

  describe('Command Pattern', () => {
    it('should define command interface correctly', async () => {
      // Mock command implementation for testing
      const mockCommand: Command<string, OkResult<string>> = {
        execute: vi.fn().mockResolvedValue({ type: 'Ok', data: 'success' })
      }

      const context: BusinessAuthContext = {
        userId: 'user-123',
        userPermissions: [],
        isAuthenticated: true
      }

      const result = await mockCommand.execute('test-input', context)
      
      expect(result.type).toBe('Ok')
      if (result.type === 'Ok') {
        expect(result.data).toBe('success')
      }
      expect(mockCommand.execute).toHaveBeenCalledWith('test-input', context)
    })
  })

  describe('Discriminated Union Results', () => {
    it('should support Ok result pattern', () => {
      const result: OkResult<string> = {
        type: 'Ok',
        data: 'test-data'
      }

      expect(result.type).toBe('Ok')
      expect(result.data).toBe('test-data')
    })

    it('should support Failed result pattern', () => {
      const result: FailedResult = {
        type: 'Failed',
        error: 'Something went wrong'
      }

      expect(result.type).toBe('Failed')
      expect(result.error).toBe('Something went wrong')
    })

    it('should support Unauthorized result pattern', () => {
      const result: UnauthorizedResult = {
        type: 'Unauthorized',
        message: 'Access denied'
      }

      expect(result.type).toBe('Unauthorized')
      expect(result.message).toBe('Access denied')
    })

    it('should support NotFound result pattern', () => {
      const result: NotFoundResult = {
        type: 'NotFound',
        message: 'Resource not found'
      }

      expect(result.type).toBe('NotFound')
      expect(result.message).toBe('Resource not found')
    })

    it('should support ValidationError result pattern', () => {
      const result: ValidationErrorResult = {
        type: 'ValidationError',
        errors: ['Field is required', 'Invalid format']
      }

      expect(result.type).toBe('ValidationError')
      expect(result.errors).toHaveLength(2)
      expect(result.errors).toContain('Field is required')
    })
  })

  describe('Type Discrimination', () => {
    it('should allow type narrowing with discriminated unions', () => {
      type TestResult = OkResult<string> | FailedResult | UnauthorizedResult

      const handleResult = (result: TestResult): string => {
        switch (result.type) {
          case 'Ok':
            return `Success: ${result.data}`
          case 'Failed':
            return `Error: ${result.error}`
          case 'Unauthorized':
            return `Unauthorized: ${result.message}`
          default: {
            // TypeScript should ensure this is never reached
            const _exhaustive: never = result
            return _exhaustive
          }
        }
      }

      const okResult: TestResult = { type: 'Ok', data: 'test' }
      const failedResult: TestResult = { type: 'Failed', error: 'error' }
      const unauthorizedResult: TestResult = { type: 'Unauthorized', message: 'denied' }

      expect(handleResult(okResult)).toBe('Success: test')
      expect(handleResult(failedResult)).toBe('Error: error')
      expect(handleResult(unauthorizedResult)).toBe('Unauthorized: denied')
    })
  })
})