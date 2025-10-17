# MTG Commander MCP Server

A Model Context Protocol (MCP) server for MTG Commander deck building, built with Node.js 22.x, TypeScript, Hono.js, and Azure Functions.

## Features

- **MCP Protocol Compliance**: Full implementation of the Model Context Protocol for seamless integration with MCP clients
- **Commander Deck Building**: Create, manage, and modify MTG Commander decks
- **Authentication & Authorization**: Secure user authentication with deck ownership validation
- **Vector Search**: Advanced card search capabilities using CosmosDB vector search
- **Dual Deployment**: Works both locally for development and on Azure Functions for production
- **Test-Driven Development**: Comprehensive test coverage using London (Mockist) TDD approach

## Requirements

- Node.js 22.x or higher
- TypeScript 5.4+
- Azure account (for production deployment)

## Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run tests**:
   ```bash
   npm test
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── types/           # TypeScript type definitions
│   ├── domain.ts    # Core domain types (Card, Deck, etc.)
│   ├── commands.ts  # Command pattern and auth types
│   └── index.ts     # Type exports
└── index.ts         # Main entry point

test/
├── setup.ts         # Test configuration and auto-mocking utilities
└── ...              # Test files (to be added)
```

## Architecture

The application follows a command pattern architecture with:

- **Command Pattern**: All operations use commands with discriminated union responses
- **Two-Layer Auth**: MCP protocol authentication + business authorization
- **London TDD**: Test-driven development with comprehensive mocking
- **Type Safety**: Full TypeScript coverage with discriminated unions

## Scripts

- `npm run build` - Build the TypeScript project
- `npm run dev` - Start development server with hot reload
- `npm test` - Run all tests once
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint with auto-fix
- `npm run clean` - Clean build artifacts

## License

MIT