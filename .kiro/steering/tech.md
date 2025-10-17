# Technology Stack & Build System

## Core Technologies

- **Runtime**: Node.js 22.18.11+ (ESM modules)
- **Language**: TypeScript 5.9+ with strict type checking
- **Web Framework**: Hono.js 4.10+ for HTTP handling
- **Cloud Platform**: Azure Functions 4.8+ for serverless deployment
- **Database**: Azure CosmosDB with vector search capabilities
- **Protocol**: Model Context Protocol (MCP) for AI assistant integration

## Development Tools

- **Build System**: TypeScript compiler with separate build/dev configs
- **Testing**: Vitest 3.2+ with London (Mockist) TDD approach
- **Linting**: ESLint 9.37+ with TypeScript rules
- **Package Manager**: npm with package-lock.json
- **Development Server**: tsx with watch mode for hot reload

## Key Dependencies

### Production
- `@azure/cosmos`: CosmosDB client for data persistence
- `@azure/functions`: Azure Functions runtime integration
- `hono`: Lightweight web framework for HTTP handling

### Development
- `vitest`: Fast unit test runner with coverage
- `tsx`: TypeScript execution for development
- `typescript-eslint`: TypeScript-aware linting rules
- `rimraf`: Cross-platform file cleanup utility

## Common Commands

### Development Workflow
```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Run tests in watch mode
npm run test:watch

# Run all tests once
npm test

# Run tests with coverage report
npm run test:coverage
```

### Code Quality
```bash
# Lint code
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Type check without emitting files
npx tsc --noEmit
```

### Build & Deploy
```bash
# Clean previous build artifacts
npm run clean

# Build for production
npm run build

# Start production server locally
npm start
```

## Configuration Files

- `tsconfig.json`: Main TypeScript configuration with strict settings
- `tsconfig.build.json`: Production build configuration
- `vitest.config.ts`: Test runner configuration with coverage
- `eslint.config.js`: ESLint rules with TypeScript support
- `package.json`: Dependencies and npm scripts

## Architecture Patterns

- **Command Pattern**: All operations use commands with discriminated union responses
- **London TDD**: Test-driven development with comprehensive mocking using auto-mock utilities
- **Two-Layer Auth**: MCP protocol authentication + business authorization
- **Dual Deployment**: Local development and Azure Functions production with same codebase