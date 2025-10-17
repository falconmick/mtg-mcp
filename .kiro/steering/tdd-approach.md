# Test-Driven Development (TDD) Approach

## Mandatory London (Mockist) TDD

**CRITICAL**: This project MUST follow the London (Mockist) TDD approach for ALL code development. No exceptions.

## Core Principles

### Universal Mocking Rule
- **EVERY external dependency MUST be mocked using createMockObject**
- createMockObject will turn all of the unit under test's dependencies to be automatically recursivly mocked
- No real implementations are used in unit tests - only the unit under test is real
- External libraries, utilities, services, repositories, local source - ALL imports must be mocked

### Red-Green-Refactor Cycle (Mandatory)
1. **Red Phase**: Write a failing test first
   - Test must not compile OR fail assertions
   - Mock ALL external dependencies using `autoMockModule`
   - Test only the behavior of the unit under test
   
2. **Green Phase**: Write minimal code to make test pass
   - Implement ONLY what's needed to satisfy the failing test
   - Never implement functionality for dependencies (they're mocked)
   
3. **Refactor Phase**: Clean up while keeping tests green
   - Improve code structure without changing behavior
   - Ensure all mocks remain properly configured

4. **Repeat**: continue from (1) adding in the next test required to implement the next smallest feature towrad our task

## Auto-Mocking Implementation

### Required Usage Pattern
```typescript
// At the top of EVERY test file, mock ALL imports
autoMockModule('../services/deckService')
autoMockModule('../repositories/deckRepository')
autoMockModule('cool-npm-project') // Even external libraries
```

### Auto-Mock Utility (Already Implemented)
The project includes `test/setup.ts` with `makeAutoMockProxy` and `autoMockModule` utilities:
- Use `autoMockModule()` for mocking entire modules
- Auto-generates mock functions for any accessed properties
- Maintains proper Vitest mock behavior and naming

## Testing Rules for Kiro

### Before Writing ANY Code
1. **Identify ALL dependencies** the unit will have
2. **Mock ALL dependencies** using `autoMockModule()`
3. **Write failing test** that describes the expected behavior
4. **Verify test fails** for the right reason

### When Writing Tests
- **Test behavior, not implementation details**
- **Mock return values** to drive specific test scenarios
- **Never test through real dependencies** - they must be mocked
- **One assertion per test** when possible for clarity

### When Writing Implementation
- **Write minimal code** to make the current failing test pass
- **Don't anticipate future requirements** - only satisfy current test
- **Don't implement mocked dependencies** - they're not real in tests

## What Kiro Must Do

### For Every New Feature
1. **Start with a failing test** - never write implementation first
2. **Mock every import** in the test file using `createAutoMockModule()`
3. **Follow Red-Green-Refactor** strictly - no shortcuts
4. **Verify mocks are working** by checking mock calls in tests

### For Every Bug Fix
1. **Write a failing test** that reproduces the bug
2. **Ensure all dependencies are mocked** in the test
3. **Fix the minimal code** to make test pass
4. **Refactor if needed** while keeping tests green

### For Every Refactor
1. **Ensure all tests pass** before starting
2. **Keep all existing mocks** properly configured
3. **Don't change test behavior** during refactoring
4. **Verify tests still pass** after refactoring

## Forbidden Practices

### Never Do These Things
- ❌ Write implementation code before writing a failing test
- ❌ Use real dependencies in unit tests (even "simple" ones)
- ❌ Skip mocking because "it's just a utility function"
- ❌ Test multiple units together in unit tests
- ❌ Write tests after implementation (Detroit/Classical approach)
- ❌ Use real database connections, file systems, or network calls in unit tests

### Always Do These Things
- ✅ Write failing test first (Red phase)
- ✅ Mock ALL external dependencies without exception
- ✅ Use `autoMockModule()` for consistent mocking
- ✅ Test only the unit under test's behavior
- ✅ Follow Red-Green-Refactor cycle religiously
- ✅ Keep tests fast and isolated

## Integration Testing Exception

**Only for E2E/Integration tests**: Use the Detroit approach with recorder pattern for external dependencies (CosmosDB, Azure services). But unit tests MUST always use London approach with complete mocking.

## Kiro Instructions Summary

When working on this codebase:
1. **Always start with a failing test**
2. **Mock every single dependency** using the provided auto-mock utilities
3. **Follow Red-Green-Refactor cycle** without deviation
4. **Never write implementation before tests**
5. **Keep tests fast, isolated, and focused on single units**

This approach ensures reliable, maintainable code with comprehensive test coverage and clear separation of concerns.