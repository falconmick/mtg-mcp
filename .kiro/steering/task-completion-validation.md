# Task Completion Validation

## Mandatory Pre-Completion Checks

Before completing any task and handing control back to the user, Kiro MUST run the following validation commands in order. All commands must pass successfully.

## Required Validation Sequence

### 1. Type Checking (Full Codebase)

```bash
npx tsc --noEmit
```

- **Purpose**: Validates TypeScript types across entire codebase including tests
- **Requirement**: Must pass with zero errors
- **Note**: The `npm run build` command only type-checks `src/` directory, so this additional check is required for complete validation

### 2. Linting

```bash
npm run lint
```

- **Purpose**: Ensures code quality and style consistency
- **Requirement**: Must pass with zero errors or warnings
- **Auto-fix**: If linting fails, attempt `npm run lint:fix` first, then re-run `npm run lint`

### 3. Testing

```bash
npm run test
```

- **Purpose**: Validates all functionality works correctly
- **Requirement**: All tests must pass (100% success rate)
- **Coverage**: Ensures London TDD approach is maintained

### 4. Build

```bash
npm run build
```

- **Purpose**: Validates production build can be created successfully
- **Requirement**: Must complete without errors
- **Output**: Generates clean `dist/` directory with compiled JavaScript

## Failure Handling

If ANY validation step fails:

1. **DO NOT** complete the task or hand back to user
2. **IMMEDIATELY** fix the failing validation making sure to follow our tdd-approach.md if we are modifying code
3. **RE-RUN** the entire validation sequence from step 1
4. **ONLY** complete the task when all validations pass

## Validation Order Rationale

1. **Type checking first**: Catches type errors early before other validations
2. **Linting second**: Ensures code quality before testing
3. **Testing third**: Validates functionality with clean, well-formatted code
4. **Build last**: Confirms production readiness after all other checks pass

## Success Criteria

Task completion is ONLY allowed when:

- ✅ `npx tsc --noEmit` exits with code 0
- ✅ `npm run lint` exits with code 0
- ✅ `npm run test` shows 100% test pass rate
- ✅ `npm run build` exits with code 0

## Exception Handling

**NO EXCEPTIONS**: This validation sequence is mandatory for every task completion, regardless of:

- Task complexity or size
- Time constraints
- User urgency
- Previous successful runs

## Integration with Development Workflow

This validation ensures:

- **Code Quality**: All code meets project standards
- **Type Safety**: Full TypeScript compliance across codebase
- **Functionality**: All features work as expected
- **Production Readiness**: Build artifacts are always deployable
- **London TDD Compliance**: Test coverage and mock usage remain consistent

## Command Reference

```bash
# Full validation sequence (run in order)
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

**Remember**: Every task completion MUST end with successful execution of this entire sequence.
