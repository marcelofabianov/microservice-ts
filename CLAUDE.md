# Claude Development Rules - Notebook API

## Project Pillars (IMMUTABLE)

These three pillars are **IMMUTABLE** and must **NEVER** be ignored in any circumstance:

### 1. Security-First
Security is the primary concern in all decisions. Every line of code must be analyzed through a security lens.

### 2. Test-Driven Development (TDD)
Tests are written BEFORE implementation. Follow the Red → Green → Refactor cycle religiously.

### 3. Domain-Driven Design (DDD)
Domain model integrity is paramount. Use Value Objects, Entities, Aggregates, and maintain domain language.

## Mandatory Pre-Commit Checklist

Before ANY commit, you MUST:

1. **Run TypeScript compiler**: `npx tsc --noEmit`
   - Zero errors allowed
   - Fix all signature mismatches
   - Fix all type errors

2. **Run ESLint**: `npx eslint "src/**/*.ts"`
   - Zero errors allowed
   - Zero warnings allowed
   - Use `/* eslint-disable */` only when absolutely necessary

3. **Run all tests**: `npm test`
   - 100% tests must pass
   - Zero failures allowed
   - Check coverage meets minimum threshold

4. **Remove excessive comments**
   - Remove TODO comments before commit
   - Remove commented-out code
   - Keep only essential documentation comments

## Code Standards

### Value Objects
- Always use private constructor
- Always provide static factory method `create()`
- Always validate input using Zod schemas
- Always implement `toString()` method
- Always make them immutable

```typescript
export class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    const validated = EmailSchema.parse(email);
    return new Email(validated);
  }

  toString(): string {
    return this.value;
  }
}
```

### Entities
- Always use private constructor
- Always provide static factory method `create()`
- Use Value Objects for all properties
- Use crypto.randomUUID() for ID generation (NEVER Math.random())

```typescript
export class User {
  private constructor(
    public readonly id: UserId,
    public readonly name: Username,
    public readonly email: Email
  ) {}

  static create(data: { id?: string; name: string; email: string }): User {
    return new User(
      data.id ? UserId.create(data.id) : UserId.generate(),
      Username.create(data.name),
      Email.create(data.email)
    );
  }
}
```

### Use Cases
- Always use Entity factory methods (NOT constructors directly)
- One responsibility per use case
- Always return output DTOs

```typescript
// ✅ CORRECT
const user = User.create({ name: input.name, email: input.email });

// ❌ WRONG
const user = new User(id, name, email);
```

### Hooks and Events
- Always convert Value Objects to strings when creating events
- Use `.toString()` method explicitly

```typescript
// ✅ CORRECT
const event = new UserCreatedEvent(user.id.toString(), {
  id: user.id.toString(),
  name: user.name.toString(),
  email: user.email.toString()
});

// ❌ WRONG
const event = new UserCreatedEvent(user.id, {
  id: user.id,
  name: user.name,
  email: user.email
});
```

### Repositories
- Always convert Value Objects to strings for Map/storage operations
- Always validate input parameters

```typescript
// ✅ CORRECT
this.users.set(user.id.toString(), user);

// ❌ WRONG
this.users.set(user.id, user);
```

## Security Rules

### Input Validation
- ALWAYS validate at domain layer using Zod
- Reject suspicious patterns (XSS, SQL injection attempts)
- Sanitize all user inputs
- Validate email format, length, and characters
- Validate string lengths with reasonable limits

### ID Generation
- ALWAYS use `crypto.randomUUID()` for secure IDs
- NEVER use `Math.random()` or `Date.now()` for IDs
- NEVER expose internal database IDs

### Sensitive Data
- NEVER log passwords, tokens, secrets, API keys
- Use logger with automatic masking for sensitive fields
- Configure helmet, CORS, and rate limiting properly

### Dependencies
- Keep all security packages up to date
- Never commit .env files
- Never commit node_modules or logs

## TDD Workflow

### 1. Red Phase - Write Failing Tests
```typescript
describe('Email', () => {
  it('should reject invalid email format', () => {
    expect(() => Email.create('invalid')).toThrow('Invalid email format');
  });
});
```

### 2. Green Phase - Make Tests Pass
```typescript
export class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    const validated = EmailSchema.parse(email);
    return new Email(validated);
  }
}
```

### 3. Refactor Phase - Improve Code
- Remove duplication
- Improve readability
- Keep tests green

## Git Commit Rules

### Atomic Commits
- One concern per commit
- Clear, descriptive messages
- Use conventional commit format

```bash
feat: add email validation to User entity
fix: correct Value Object usage in hooks
refactor: extract validation logic to schema
test: add security test cases for XSS prevention
docs: update security guidelines
```

### Commit Message Format
```
<type>: <short description>

- Bullet point with detail
- Another detail
- Test status

Tests: X passing
```

### Never Commit When
- TypeScript has errors
- ESLint has warnings/errors
- Tests are failing
- Excessive comments remain

## File Organization

```
src/
├── core/           # Core infrastructure
│   ├── event/      # Event system
│   ├── logger/     # Secure logging
│   ├── middleware/ # Security middlewares
│   └── di/         # Dependency injection
├── user/           # User domain
│   ├── domain/     # Entities, Value Objects, Events
│   ├── usecase/    # Use cases
│   ├── port/       # Interfaces
│   ├── adapter/    # HTTP handlers
│   ├── storage/    # Repositories
│   ├── hook/       # Use case hooks
│   └── subscriber/ # Event subscribers
└── main.ts         # Application entry point
```

## Testing Rules

- Write tests BEFORE implementation
- Test all validation rules
- Test all error cases
- Test all edge cases
- Aim for >90% code coverage
- Never skip tests to make commits faster

## ESLint Configuration

- Use flat config format (eslint.config.js)
- Enable TypeScript parser
- Enable recommended rules
- Warn on console.log usage
- Use `/* eslint-disable no-console */` only in:
  - main.ts (application entry)
  - Repositories (temporary logging)
  - Subscribers (event logging)

## Documentation

- Keep _docs/ folder updated
- Document all architectural decisions
- Update security guidelines when adding features
- Reference project-pillars.md for guidance

## Performance Considerations

- Use indexes in production databases
- Implement caching strategies
- Use connection pooling
- Monitor and log performance metrics
- Set reasonable rate limits

## Error Handling

- Use domain-specific errors
- Never expose internal errors to clients
- Log all errors with context
- Use proper HTTP status codes
- Provide meaningful error messages

## Code Review Checklist

Before considering any code complete:

- [ ] TypeScript compiles without errors
- [ ] ESLint passes without warnings
- [ ] All tests pass
- [ ] Test coverage is adequate
- [ ] Security implications reviewed
- [ ] Value Objects used correctly
- [ ] Factory methods used (not constructors)
- [ ] Input validation present
- [ ] Sensitive data not logged
- [ ] No excessive comments
- [ ] Follows DDD patterns
- [ ] Follows TDD approach
- [ ] Security-first mindset applied

## References

See detailed documentation in:
- `_docs/project-pillars.md` - Detailed pillar explanations
- `_docs/security-guidelines.md` - Complete security practices
- `_docs/security-audit-report.md` - Known vulnerabilities and fixes
- `_docs/security-implementation-plan.md` - Sprint planning

---

**Remember**: These rules exist to maintain code quality, security, and architectural integrity. They are not suggestions—they are requirements.
