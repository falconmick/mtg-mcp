# Design Document

## Overview

The MTG Commander MCP Server is designed as a Node.js 22.x application using Hono.js for HTTP handling and Azure Functions for deployment. The system implements the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) to expose deck building functionality while maintaining strict authentication and authorization controls. The architecture follows a command pattern with discriminated union responses, preparing for future API separation while maintaining in-memory operations initially.

**Key References:**
- [MCP Specification](https://modelcontextprotocol.io/docs/specification)
- [MCP Server Implementation Guide](https://modelcontextprotocol.io/docs/concepts/servers)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Client[Remote MCP User] --> Gateway[Azure Functions Gateway]
    Gateway --> Hono[Hono.js Router]
    Hono --> MCPAuth[MCP Authentication Middleware]
    MCPAuth --> MCP[MCP Server Handler]
    MCP --> Commands[Command Handlers]
    Commands --> BizAuth[Business Authorization Layer]
    BizAuth --> Services[Business Services]
    Services --> Cosmos[(CosmosDB)]
    Services --> Vector[Vector Search]
    
    subgraph "Command Pattern"
        Commands --> DeckCmd[Deck Commands]
        Commands --> CardCmd[Card Commands]
        Commands --> UserCmd[User Commands]
    end
    
    subgraph "Local Development Path"
        LocalClient[Local Kiro Client] --> MCP
    end
```

### Deployment Architecture

The system supports dual deployment modes with clear separation of concerns:

1. **Local Development**: 
   - Direct MCP server exposure bypassing Azure Functions layer
   - MCP authentication can be simplified/mocked for development
   - Business authorization layer remains fully functional
   - Allows direct connection from Kiro IDE for testing

2. **Azure Functions Production**: 
   - Full MCP authentication for remote clients
   - Serverless deployment with HTTP triggers
   - Same business logic and authorization layer
   - Maintains identical MCP contract

## Components and Interfaces

### Core Interfaces

#### Command Pattern Base Types
```typescript
// All command results follow the discriminated union pattern with a 'type' field
// Each command defines its own specific result type based on its needs

// Base command type - takes business auth context
type Command<TInput, TResult> = {
  execute(input: TInput, context: BusinessAuthContext): Promise<TResult>
}

// Discriminated Union Pattern:
// All TResult types use discriminated unions with a 'type' field for pattern matching
// Each command defines which result types it needs from common patterns like:
// - { type: 'Ok'; data: T } - Successful operation with data
// - { type: 'Failed'; error: string } - Generic failure
// - { type: 'Unauthorized'; message: string } - Authorization failure
// - { type: 'NotFound'; message: string } - Resource not found
// - { type: 'ValidationError'; errors: string[] } - Input validation failure
// - Command-specific types like { type: 'DeckLimitExceeded'; currentCount: number; maxAllowed: number }

// Example pattern (each command chooses which types it needs):
// type SomeCommandResult = 
//   | { type: 'Ok'; data: SomeData }
//   | { type: 'ValidationError'; errors: string[] }
//   | { type: 'SomeSpecificError'; specificField: string }
```

#### Authentication & Authorization Contexts

Based on the [Model Context Protocol specification](https://modelcontextprotocol.io/), MCP servers handle authentication through client capabilities and server initialization. Our design aligns with MCP patterns while adding business-level authorization.

```typescript
// MCP-level authentication (infrastructure concern)
// Follows MCP client initialization and capability patterns
type MCPAuthContext = {
  clientInfo: {
    name: string
    version: string
  }
  serverCapabilities: string[]
  isValidMCPClient: boolean
  connectionId: string
}

// Business-level authorization (domain concern)
// Extracted from MCP tool call arguments and business context
type BusinessAuthContext = {
  userId: string
  userPermissions: string[]
  isAuthenticated: boolean
  sessionId?: string
}

// MCP Authentication follows the protocol's client/server handshake
// Reference: https://modelcontextprotocol.io/docs/concepts/transports
type MCPAuthenticationService = {
  validateClientCapabilities(clientInfo: any): Promise<MCPAuthContext>
  handleInitialization(initRequest: any): Promise<MCPAuthContext>
}

// Business authorization is separate from MCP protocol concerns
type BusinessAuthorizationService = {
  extractUserContext(toolArguments: any, mcpContext: MCPAuthContext): Promise<BusinessAuthContext>
  authorize(context: BusinessAuthContext, resource: string, action: string): boolean
}
```

#### MCP Server Interface

Following the [MCP Server specification](https://modelcontextprotocol.io/docs/concepts/servers), our server implements the standard MCP protocol with tools and resources.

```typescript
// Standard MCP Server type following the protocol specification
type MCPServer = {
  // MCP Protocol methods
  initialize(params: InitializeParams): Promise<InitializeResult>
  listTools(): Promise<ListToolsResult>
  callTool(params: CallToolParams): Promise<CallToolResult>
  
  // Optional MCP capabilities
  listResources?(): Promise<ListResourcesResult>
  readResource?(params: ReadResourceParams): Promise<ReadResourceResult>
}

// MCP Tool definition following the specification
// Reference: https://modelcontextprotocol.io/docs/concepts/tools
type Tool = {
  name: string
  description: string
  inputSchema: {
    type: "object"
    properties: Record<string, any>
    required?: string[]
  }
}

// MCP Protocol types following the specification
type CallToolParams = {
  name: string
  arguments?: Record<string, any>
}

type CallToolResult = {
  content: Array<{
    type: "text" | "image" | "resource"
    text?: string
    data?: string
    mimeType?: string
  }>
  isError?: boolean
}
```

### Business Domain Models

#### Card Model (Simplified)
```typescript
type Card = {
  id: string
  name: string
  manaCost: string
  type: string
  text: string
  power?: number
  toughness?: number
  colors: string[]
  rarity: string
  set: string
  vectorEmbedding?: number[] // For vector search
}
```

#### Deck Models
```typescript
type DeckFormat = 'commander' | 'standard' | 'pauper' | 'modern' | 'legacy' | 'vintage'

type Deck = {
  id: string
  userId: string
  name: string
  description?: string
  format: DeckFormat
  formatSpecificData?: {
    // For Commander format
    commander?: Card
    // Future formats can add their own specific data here
    // e.g., sideboard?: Card[] for formats that support sideboards
  }
  cards: DeckCard[]
  createdAt: Date
  updatedAt: Date
}

type DeckCard = {
  card: Card
  quantity: number
}

type DeckSummary = {
  id: string
  name: string
  description?: string
  format: DeckFormat
  formatSpecificSummary?: {
    commanderName?: string  // For Commander format
    // Other formats can add their summary data here
  }
  cardCount: number
  lastModified: Date
}
```

### Command Definitions

#### Deck Commands
```typescript
// List User Decks
type ListDecksResult = 
  | { type: 'Ok'; decks: DeckSummary[] }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type ListDecksCommand = Command<void, ListDecksResult>

// Create Deck
type CreateDeckInput = {
  name: string
  description?: string
  format: DeckFormat
}

type CreateDeckResult = 
  | { type: 'Ok'; deck: Deck }
  | { type: 'ValidationError'; errors: string[] }
  | { type: 'DuplicateName'; name: string }
  | { type: 'UnsupportedFormat'; format: string }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type CreateDeckCommand = Command<CreateDeckInput, CreateDeckResult>

// Get Deck
type GetDeckInput = {
  deckId: string
}

type GetDeckResult = 
  | { type: 'Ok'; deck: Deck }
  | { type: 'NotFound'; deckId: string }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type GetDeckCommand = Command<GetDeckInput, GetDeckResult>

// Add Card to Deck
type AddCardInput = {
  deckId: string
  cardId: string
  quantity: number
}

type AddCardResult = 
  | { type: 'Ok'; deck: Deck }
  | { type: 'DeckNotFound'; deckId: string }
  | { type: 'CardNotFound'; cardId: string }
  | { type: 'FormatViolation'; reason: string; format: DeckFormat }
  | { type: 'DeckLimitExceeded'; currentCount: number; maxAllowed: number }
  | { type: 'ValidationError'; errors: string[] }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type AddCardCommand = Command<AddCardInput, AddCardResult>

// Remove Card from Deck
type RemoveCardInput = {
  deckId: string
  cardId: string
  quantity?: number
}

type RemoveCardResult = 
  | { type: 'Ok'; deck: Deck }
  | { type: 'DeckNotFound'; deckId: string }
  | { type: 'CardNotInDeck'; cardId: string }
  | { type: 'InsufficientQuantity'; requested: number; available: number }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type RemoveCardCommand = Command<RemoveCardInput, RemoveCardResult>

// Set Format-Specific Data (e.g., Commander for Commander format)
type SetFormatDataInput = {
  deckId: string
  formatData: {
    // For Commander format
    commander?: string  // cardId
    // Future formats can add their specific data here
  }
}

type SetFormatDataResult = 
  | { type: 'Ok'; deck: Deck }
  | { type: 'DeckNotFound'; deckId: string }
  | { type: 'CardNotFound'; cardId: string }
  | { type: 'InvalidFormatData'; reason: string }
  | { type: 'FormatMismatch'; expectedFormat: DeckFormat; actualFormat: DeckFormat }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type SetFormatDataCommand = Command<SetFormatDataInput, SetFormatDataResult>
```

#### Card Commands
```typescript
// Search Cards using azure cosmos vector searching
type SearchCardsInput = {
  query: string
  filters?: {
    colors?: string[]
    types?: string[]
    manaCost?: string
    rarity?: string[]
  }
  limit?: number
}

type SearchCardsResult = 
  | { type: 'Ok'; cards: Card[]; totalCount: number }
  | { type: 'ValidationError'; errors: string[] }
  | { type: 'SearchTimeout'; message: string }
  | { type: 'Unauthorized'; message: string }
  | { type: 'Failed'; error: string }

type SearchCardsCommand = Command<SearchCardsInput, SearchCardsResult>
```

### Service Layer

#### Deck Service
```typescript
// Service-level result types using union patterns
type DeckServiceResult<T> = 
  | { success: true; data: T }
  | { success: false; error: DeckServiceError }

type DeckServiceError = 
  | 'DECK_NOT_FOUND'
  | 'UNAUTHORIZED_ACCESS'
  | 'DUPLICATE_NAME'
  | 'FORMAT_VIOLATION'
  | 'INVALID_FORMAT_DATA'

type DeckService = {
  listUserDecks(userId: string, format?: DeckFormat): Promise<DeckServiceResult<DeckSummary[]>>
  createDeck(userId: string, input: CreateDeckInput): Promise<DeckServiceResult<Deck>>
  getDeck(deckId: string, userId: string): Promise<DeckServiceResult<Deck>>
  addCardToDeck(deckId: string, cardId: string, quantity: number, userId: string): Promise<DeckServiceResult<Deck>>
  removeCardFromDeck(deckId: string, cardId: string, quantity: number, userId: string): Promise<DeckServiceResult<Deck>>
  setFormatData(deckId: string, formatData: any, userId: string): Promise<DeckServiceResult<Deck>>
  validateDeckForFormat(deck: Deck): Promise<{ isValid: boolean; violations: string[] }>
}
```

#### Card Service
```typescript
type CardServiceResult<T> = 
  | { success: true; data: T }
  | { success: false; error: CardServiceError }

type CardServiceError = 
  | 'CARD_NOT_FOUND'
  | 'SEARCH_TIMEOUT'
  | 'INVALID_SEARCH_PARAMS'

type CardService = {
  searchCards(query: string, filters?: SearchFilters): Promise<CardServiceResult<Card[]>>
  getCard(cardId: string): Promise<CardServiceResult<Card>>
  getCardsByIds(cardIds: string[]): Promise<CardServiceResult<Card[]>>
}
```

### Repository Layer

#### CosmosDB Repositories
```typescript
// Repository-level result types using union patterns
type RepositoryResult<T> = 
  | { found: true; data: T }
  | { found: false }
  | { error: string } // For expected database errors like constraint violations

type RepositoryListResult<T> = 
  | { success: true; data: T[] }
  | { error: string }

type RepositoryWriteResult<T> = 
  | { success: true; data: T }
  | { conflict: true; conflictField: string }
  | { error: string }

type DeckRepository = {
  findByUserId(userId: string, format?: DeckFormat): Promise<RepositoryListResult<Deck>>
  findById(id: string): Promise<RepositoryResult<Deck>>
  create(deck: Deck): Promise<RepositoryWriteResult<Deck>>
  update(deck: Deck): Promise<RepositoryWriteResult<Deck>>
  delete(id: string): Promise<{ success: true } | { error: string }>
}

type CardRepository = {
  search(query: string, filters?: SearchFilters): Promise<RepositoryListResult<Card>>
  findById(id: string): Promise<RepositoryResult<Card>>
  findByIds(ids: string[]): Promise<RepositoryListResult<Card>>
  vectorSearch(embedding: number[], limit: number): Promise<RepositoryListResult<Card>>
}
```

## Data Models

### CosmosDB Container Structure

#### Decks Container
```json
{
  "id": "deck-uuid",
  "partitionKey": "user-id",
  "type": "deck",
  "userId": "user-id",
  "name": "Deck Name",
  "description": "Optional description",
  "format": "commander",
  "formatSpecificData": {
    "commander": {
      "cardId": "card-uuid",
      "card": { /* Card object */ }
    }
  },
  "cards": [
    {
      "cardId": "card-uuid",
      "quantity": 1,
      "card": { /* Card object */ }
    }
  ],
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### Cards Container
```json
{
  "id": "card-uuid",
  "partitionKey": "card-set",
  "type": "card",
  "name": "Card Name",
  "manaCost": "{2}{U}{U}",
  "type": "Creature — Human Wizard",
  "text": "Card text",
  "power": 2,
  "toughness": 2,
  "colors": ["U"],
  "rarity": "rare",
  "set": "SET",
  "vectorEmbedding": [0.1, 0.2, ...]
}
```

### Vector Search Configuration

Azure CosmosDB vector search will be configured for:
- Card name similarity
- Card text semantic search
- Mana cost and color identity matching
- Type-based filtering

## Error Handling

### Error Types
```typescript
enum ErrorType {
  AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
  AUTHORIZATION_DENIED = 'AUTHORIZATION_DENIED',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  DUPLICATE_RESOURCE = 'DUPLICATE_RESOURCE',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR'
}

type AppError = {
  type: ErrorType
  message: string
  details?: any
  stack?: string
}
```

### Error Handling Strategy

The system uses a hybrid approach combining union types for expected errors and exception handling for unexpected failures:

1. **Command Level**: 
   - All commands return discriminated union results
   - Wrap all service calls in try/catch to handle unexpected exceptions
   - Convert service union results and caught exceptions to command result types

2. **Service Level**: 
   - Return union types for expected business logic errors (validation, not found, etc.)
   - Allow unexpected exceptions to bubble up (database connection failures, etc.)
   - Use union types like `ServiceResult<T> = { success: true; data: T } | { success: false; error: BusinessError }`

3. **Repository Level**: 
   - Return union types for expected database operations (not found, constraint violations)
   - Allow unexpected database errors to throw exceptions (connection issues, timeout)
   - Use union types like `RepositoryResult<T> = { found: true; data: T } | { found: false } | { error: string }`

4. **HTTP Level**: Hono middleware converts command results to appropriate HTTP responses

5. **MCP Level**: MCP server translates command results to MCP-compliant error responses

**Error Flow Example:**
```typescript
// Repository returns union for expected cases
type FindDeckResult = { found: true; data: Deck } | { found: false } | { error: string }

// Service returns union for business errors, lets exceptions bubble
type GetDeckServiceResult = { success: true; data: Deck } | { success: false; error: 'DECK_NOT_FOUND' | 'UNAUTHORIZED_ACCESS' }

// Command implementation with try/catch wrapper
class GetDeckCommandImpl implements GetDeckCommand {
  async execute(input: GetDeckInput, context: BusinessAuthContext): Promise<GetDeckResult> {
    try {
      const serviceResult = await this.deckService.getDeck(input.deckId, context.userId)
      
      if (serviceResult.success) {
        return { type: 'Ok', deck: serviceResult.data }
      }
      
      // Convert service errors to command result types
      switch (serviceResult.error) {
        case 'DECK_NOT_FOUND':
          return { type: 'NotFound', deckId: input.deckId }
        case 'UNAUTHORIZED_ACCESS':
          return { type: 'Unauthorized', message: 'Access denied' }
        default:
          return { type: 'Failed', error: `Service error: ${serviceResult.error}` }
      }
    } catch (error) {
      // Catch unexpected exceptions (database connection, etc.)
      return { type: 'Failed', error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }
}
```

### Logging and Monitoring

#### Structured Logging
- Implement structured logging solution (evaluate options like Winston, Pino, or @azure/logger)
- JSON-formatted logs with consistent schema for parsing and analysis
- Contextual logging with correlation IDs for request tracing
- Log levels: ERROR, WARN, INFO, DEBUG with appropriate filtering

#### Metrics and Observability
- OpenTelemetry (OTEL) for metrics collection and distributed tracing
- Custom metrics for:
  - Command execution times and success/failure rates
  - MCP tool call frequency and performance
  - Database operation latencies
  - Authentication/authorization events
- Integration with Azure Monitor/Application Insights for production monitoring

#### Audit and Security Logging
- Authentication and authorization audit logs
- Deck access and modification tracking
- Failed authentication attempts and security events
- Compliance logging for user data access patterns

## Testing Strategy

### Test Structure Following London (Mockist) TDD

**Universal Mocking Principle**: ALL code written follows the London (Mockist) approach where EVERY external dependency is mocked at every layer. No real implementations are used in unit tests.

#### Unit Tests with Complete Dependency Mocking
- **Command Tests**: Mock ALL dependencies - services, authorization services, logging, etc.
- **Service Tests**: Mock ALL dependencies - repositories, external APIs, validation services, etc.
- **Repository Tests**: Mock ALL dependencies - CosmosDB client, connection managers, configuration services, etc.
- **MCP Server Tests**: Mock ALL dependencies - command handlers, authentication services, etc.
- **Utility/Helper Tests**: Mock ALL dependencies - file systems, network calls, external libraries, etc.

**Key Principle**: If a module imports another module, that imported module MUST be mocked in tests. No exceptions.

#### Auto-Mocking Implementation for London Approach
```typescript
// Auto-mock utility for consistent mocking across ALL tests
// This utility ensures EVERY external dependency is mocked automatically
function autoMockModule(path: string) {
  vi.mock(path, async () => {
    const actual = await vi.importActual<any>(path).catch(() => ({}))
    const mocked: Record<string, any> = { __esModule: true }
    
    for (const key of Object.keys(actual)) {
      mocked[key] = makeAutoMockProxy([key])
    }
    
    return mocked
  })
}

function makeAutoMockProxy(path: string[] = []): any {
  const fn = vi.fn().mockName(path.join('.') || '<root>')
  
  return new Proxy(fn, {
    get(target, prop) {
      if (prop === 'mock') return target.mock
      if (prop === 'toString') return () => `<AutoMock:${path.join('.')}>`
      return makeAutoMockProxy([...path, String(prop)])
    },
    apply(target, thisArg, argList) {
      return target(...argList)
    },
  })
}

// Example usage - ALL dependencies must be mocked
// autoMockModule('../services/deckService')
// autoMockModule('../repositories/cosmosClient')
// autoMockModule('../utils/logger')
// autoMockModule('../auth/authService')
// autoMockModule('uuid') // Even external libraries
```

#### Test Categories and London TDD Cycle

**Strict London (Mockist) TDD Cycle for ALL Code:**

1. **Red Phase**: 
   - Write failing tests that don't compile or fail assertions
   - Mock ALL external dependencies using autoMockModule
   - Test only the unit under test, never its dependencies

2. **Green Phase**: 
   - Implement minimal code to make tests pass
   - Only write code that directly satisfies the failing test
   - Never implement functionality for dependencies (they're mocked)

3. **Refactor Phase**: 
   - Clean up code while maintaining green tests
   - Ensure all mocks remain properly configured
   - Verify no real dependencies leak into tests

**London Approach Rules:**
- Every import statement in production code = autoMockModule call in test
- Test behavior, not implementation details
- Mock return values to drive the test scenario
- Never test through real dependencies

#### Integration Tests (Detroit Approach with Recorder Pattern)

**Minimal E2E Tests for MCP Abilities:**
Each MCP-exposed ability will have minimal end-to-end tests using the Detroit approach, where only external dependencies (outside this codebase) are mocked.

**Recorder Pattern for External Dependencies:**
```typescript
// Recorder pattern for external calls (CosmosDB, Azure services, etc.)
type RecordedCall = {
  method: string
  args: any[]
  response: any
  timestamp: number
}

type RecorderMode = 'record' | 'replay'

function createRecorderMock<T>(modulePath: string, mode: RecorderMode = 'replay') {
  const recordingsFile = `./test/recordings/${modulePath.replace(/[\/\\]/g, '_')}.json`
  
  vi.mock(modulePath, async () => {
    const actual = await vi.importActual<T>(modulePath)
    const recordings: RecordedCall[] = mode === 'replay' ? loadRecordings(recordingsFile) : []
    let callIndex = 0
    
    return new Proxy(actual, {
      get(target, prop) {
        if (typeof target[prop] === 'function') {
          return async (...args: any[]) => {
            if (mode === 'record') {
              const response = await target[prop](...args)
              saveRecording(recordingsFile, { method: prop, args, response, timestamp: Date.now() })
              return response
            } else {
              // Replay mode - return recorded response
              const recording = recordings[callIndex++]
              if (!recording || recording.method !== prop) {
                throw new Error(`Recording mismatch: expected ${recording?.method}, got ${prop}`)
              }
              return recording.response
            }
          }
        }
        return target[prop]
      }
    })
  })
}

// Usage in e2e tests
// createRecorderMock('@azure/cosmos', 'record') // First run to record
// createRecorderMock('@azure/cosmos', 'replay') // Subsequent runs use recordings
```

**E2E Test Structure:**
- **MCP Protocol Integration**: Full MCP client-server communication
- **Business Logic Integration**: Real service and repository interactions (Detroit approach)
- **External Dependency Mocking**: Only CosmosDB, Azure services, and third-party APIs use recorder pattern
- **Deterministic Execution**: Recorded responses ensure consistent test results

#### Test Data Management

**Unit Tests (London Approach):**
- Test fixtures for cards and decks
- Mock authentication contexts
- Deterministic test data generation
- All dependencies mocked with controlled responses

**E2E Tests (Detroit + Recorder):**
- Real test data for business logic validation
- Recorded external API responses for consistency
- Test database seeding for integration scenarios
- Environment-specific test configurations

**Recorder Pattern Management:**
- Recording files stored in version control for consistency
- Environment flag to switch between record/replay modes
- Validation that call order and count remain constant
- Easy re-recording when external APIs change

### Continuous Integration (GitHub Actions)

**Multi-Stage GitHub Actions Pipeline:**

**Phase 1: Build & Test Artifact**
- Build application artifact
- TypeScript type checking
- ESLint code quality checks
- Unit tests (London approach with full mocking)
- E2E tests in recorder playback mode (fast, deterministic)
- Artifact creation and storage

**Phase 2: Dev Environment (Automatic on Phase 1 Success)**
- Automatic deployment to dev Azure Functions environment
- Post-deployment E2E tests in record mode (results discarded)

**Phase 3: Prod Environment (Manual Approval Required)**
- Manual approval gate in GitHub Actions workflow
- Deployment to production Azure Functions environment
- Optional manual E2E test execution in live mode

**GitHub Actions Configuration:**
- Pre-commit hooks running unit tests only (fast feedback)
- Environment-specific deployment configurations (allowing re-use of build artifact throughout promotion)
- Secure secret management for Azure credentials
- Workflow artifacts for deployment packages
- Manual approval controls for production releases

## Security Considerations

### Two-Layer Authentication/Authorization Flow

#### Layer 1: MCP Protocol Authentication
Following the [MCP initialization flow](https://modelcontextprotocol.io/docs/concepts/transports):
1. MCP client initiates connection with client info and capabilities
2. Server validates client capabilities and establishes MCP session
3. MCPAuthContext is created containing validated client information
4. Standard MCP protocol handshake ensures only valid MCP clients can connect

#### Layer 2: Business Authorization  
Business logic authorization separate from MCP protocol:
1. MCP tool calls include user authentication token in tool arguments
2. Business authorization service extracts user context from tool arguments
3. BusinessAuthContext is created and passed to command handlers
4. Each command validates user authorization for requested business resources
5. Business authorization is completely independent of MCP client authentication

### Authorization Model
- **MCP Protocol Level**: Standard MCP client validation per [protocol specification](https://modelcontextprotocol.io/docs/concepts/clients)
- **Business Level**: Users can only access their own decks through token-based authorization
- **Card Database**: Read-only access for all authenticated business users
- **Admin Users** (future): Can access all decks through business authorization

### Local Development Security
- MCP protocol authentication follows standard initialization for local clients
- Business authorization layer remains fully active in all environments
- Local development uses same MCP protocol as production
- Allows secure testing with real MCP client behavior

### Data Protection
- Sensitive data encryption at rest in CosmosDB
- Secure token handling at both MCP protocol and business layers
- Input sanitization and validation at all entry points per [MCP security guidelines](https://modelcontextprotocol.io/docs/concepts/security)
- Clear separation prevents business logic from depending on infrastructure auth