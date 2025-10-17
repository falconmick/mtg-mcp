/**
 * Command pattern base types and authentication contexts
 * Following the discriminated union pattern for type safety
 */

/**
 * Base command interface following the command pattern
 * All commands take business auth context and return discriminated union results
 */
export type Command<TInput, TResult> = {
  execute(input: TInput, context: BusinessAuthContext): Promise<TResult>
}

/**
 * MCP-level authentication context (infrastructure concern)
 * Follows MCP client initialization and capability patterns
 */
export type MCPAuthContext = {
  /** Client information from MCP handshake */
  clientInfo: {
    name: string
    version: string
  }
  /** Server capabilities negotiated */
  serverCapabilities: string[]
  /** Whether this is a valid MCP client */
  isValidMCPClient: boolean
  /** Unique connection identifier */
  connectionId: string
}

/**
 * Business-level authorization context (domain concern)
 * Extracted from MCP tool call arguments and business context
 */
export type BusinessAuthContext = {
  /** User identifier */
  userId: string
  /** User permissions array */
  userPermissions: string[]
  /** Whether user is authenticated */
  isAuthenticated: boolean
  /** Optional session identifier */
  sessionId?: string
}

/**
 * Common discriminated union result patterns
 * Commands choose which of these patterns they need for their specific use case
 */

/** Successful operation with data */
export type OkResult<T> = {
  type: 'Ok'
  data: T
}

/** Generic failure */
export type FailedResult = {
  type: 'Failed'
  error: string
}

/** Authorization failure */
export type UnauthorizedResult = {
  type: 'Unauthorized'
  message: string
}

/** Resource not found */
export type NotFoundResult = {
  type: 'NotFound'
  message: string
}

/** Input validation failure */
export type ValidationErrorResult = {
  type: 'ValidationError'
  errors: string[]
}

/**
 * Example command-specific result types
 * Each command defines its own result type using the patterns above
 */

/** Example: Deck limit exceeded (command-specific) */
export type DeckLimitExceededResult = {
  type: 'DeckLimitExceeded'
  currentCount: number
  maxAllowed: number
}

/** Example: Duplicate resource (command-specific) */
export type DuplicateResourceResult = {
  type: 'DuplicateResource'
  resourceType: string
  identifier: string
}