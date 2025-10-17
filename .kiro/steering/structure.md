# Project Structure & Organization

## Root Directory Layout

```
├── .git/                    # Git version control
├── .gitignore              # Git ignore patterns
├── .kiro/                  # Kiro IDE configuration
│   ├── settings/           # IDE settings and MCP config
│   ├── specs/              # Feature specifications
│   └── steering/           # AI assistant guidance rules
├── dist/                   # Compiled TypeScript output
├── node_modules/           # npm dependencies
├── src/                    # Source code
├── test/                   # Test files
├── package.json            # Project dependencies and scripts
├── package-lock.json       # Locked dependency versions
├── README.md              # Project documentation
├── tsconfig.json          # TypeScript configuration
├── tsconfig.build.json    # Production build config
├── vitest.config.ts       # Test runner configuration
└── eslint.config.js       # Code linting rules
```

## Source Code Organization (`src/`)

```
src/
├── index.ts               # Main entry point and exports
├── types/                 # TypeScript type definitions
│   ├── domain.ts          # Core domain types (Card, Deck, etc.)
│   ├── commands.ts        # Command pattern and auth types
│   └── index.ts           # Type exports
├── commands/              # Command implementations (future)
├── services/              # Business logic services (future)
├── repositories/          # Data access layer (future)
├── mcp/                   # MCP server implementation (future)
└── utils/                 # Shared utilities (future)
```

## Test Organization (`test/`)

```
test/
├── setup.ts               # Global test configuration and auto-mocking
├── types/                 # Type definition tests
│   ├── domain.test.ts     # Domain type tests
│   └── commands.test.ts   # Command type tests
├── utils/                 # Test utilities
│   └── auto-mock.test.ts  # Auto-mock utility tests
├── commands/              # Command implementation tests (future)
├── services/              # Service layer tests (future)
├── repositories/          # Repository tests (future)
└── e2e/                   # End-to-end integration tests (future)
```

## Configuration Files

### TypeScript Configuration
- `tsconfig.json`: Main config with strict type checking, includes both src/ and test/
- `tsconfig.build.json`: Production build config, src/ only with declaration files
- **Note**: Current tsconfig.json has rootDir issue - test files outside src/ rootDir

### Testing Setup
- `vitest.config.ts`: Test runner with coverage, globals, and setup files
- `test/setup.ts`: Auto-mocking utilities for London TDD approach
- Coverage excludes: node_modules, dist, test files, config files

### Code Quality
- `eslint.config.js`: TypeScript-aware linting with recommended rules
- Ignores: dist/, node_modules/, coverage/
- Key rules: no-unused-vars, prefer-const, no-var

## Naming Conventions

### Files and Directories
- **Directories**: lowercase with hyphens (e.g., `command-handlers/`)
- **TypeScript files**: camelCase with descriptive names (e.g., `deckService.ts`)
- **Test files**: match source file with `.test.ts` suffix (e.g., `deckService.test.ts`)
- **Type files**: descriptive names in `types/` directory (e.g., `domain.ts`, `commands.ts`)

### Code Conventions
- **Types**: PascalCase (e.g., `Card`, `DeckSummary`)
- **Interfaces**: PascalCase with descriptive names (e.g., `DeckRepository`)
- **Functions/Variables**: camelCase (e.g., `createDeck`, `userId`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_DECK_SIZE`)
- **Enums**: PascalCase with descriptive values (e.g., `DeckFormat`)

## Architecture Layers

### Command Pattern Structure
```
MCP Server → Command Handlers → Business Services → Repositories → CosmosDB
     ↓              ↓                    ↓              ↓
   Auth Layer → Business Auth → Service Layer → Data Layer
```

### Dependency Flow
- **Inward Dependencies**: Each layer only depends on inner layers
- **Interface Segregation**: Each layer defines interfaces for its dependencies
- **Mocking Strategy**: London TDD with complete dependency mocking at every layer

## Import/Export Patterns

### Barrel Exports
- `src/types/index.ts`: Re-exports all type definitions
- `src/index.ts`: Main entry point exports for external consumption

### Import Conventions
- **Relative imports**: Use `.js` extension for ESM compatibility
- **External dependencies**: Import from package names
- **Internal modules**: Use relative paths with proper extensions

### ESM Module Format
- All files use ESM (`import`/`export`)
- `package.json` specifies `"type": "module"`
- TypeScript configured for ESNext module resolution