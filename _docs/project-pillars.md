# Project Pillars - Notebook Project

**Versão**: 1.0.0
**Data de Criação**: 2026-02-08
**Status**: 🔒 IMUTÁVEL - Estes pilares são fundamentais e não podem ser ignorados

---

## 🎯 Introdução

Este projeto é construído sobre **três pilares fundamentais** que guiam todas as decisões de desenvolvimento, arquitetura e qualidade de código. Estes pilares **NÃO SÃO NEGOCIÁVEIS** e devem ser seguidos por todos os membros do time, sem exceções.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│     🔒 Security-First  +  ✅ TDD  +  🏗️ DDD = SUCCESS      │
│                                                             │
│  Qualquer código que violar esses pilares será rejeitado   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🏛️ Os Três Pilares

### 1. 🔒 Security-First (Segurança em Primeiro Lugar)

**Princípio**: A segurança não é uma feature adicional, é um requisito fundamental que deve ser considerado em **TODAS** as decisões de desenvolvimento.

#### O que significa Security-First?

**Antes de escrever qualquer código, pergunte-se**:
1. ✅ Este código pode ser explorado maliciosamente?
2. ✅ Estou validando e sanitizando todas as entradas?
3. ✅ Estou expondo informações sensíveis?
4. ✅ Este código segue o princípio do menor privilégio?
5. ✅ Como este código falha? Falha de forma segura?

#### Práticas Obrigatórias

**✅ SEMPRE fazer**:
```typescript
// 1. Validar TODAS as entradas
const email = Email.create(untrustedInput); // Valida ou throws

// 2. Usar Value Objects para garantir invariantes
class User {
  constructor(
    public readonly id: UserId,      // ✅ Type-safe
    public readonly email: Email,    // ✅ Sempre válido
    public readonly name: Username   // ✅ Sempre válido
  ) {}
}

// 3. Nunca confiar em inputs do cliente
const userId = req.user.id; // ✅ Vem do token JWT verificado
// NÃO: const userId = req.body.userId; // ❌ Cliente pode mentir

// 4. Logs seguros (sem dados sensíveis)
logger.info('User action', { userId: user.id }); // ✅ Apenas ID
// NÃO: logger.info('User', { email, password }); // ❌ Expõe dados

// 5. Error handling seguro
res.status(500).json({ error: 'Internal Server Error' }); // ✅ Genérico
// NÃO: res.json({ error: error.stack }); // ❌ Expõe internals
```

**❌ NUNCA fazer**:
```typescript
// ❌ Desabilitar validação "temporariamente"
const user = new User(req.body.id, req.body.name, req.body.email);

// ❌ Commitar secrets
const apiKey = "sk_live_abc123"; // Hardcoded

// ❌ SQL injection vulnerável
db.query(`SELECT * FROM users WHERE id = ${userId}`);

// ❌ Confiar em client-side validation apenas
if (req.body.isValid) { ... } // Cliente pode burlar

// ❌ Expor stack traces
console.log(error.stack);
```

#### Checklist Security-First

Antes de criar um PR, verifique:
- [ ] Todas as entradas são validadas com schema (Zod)?
- [ ] Value Objects são usados para tipos de domínio?
- [ ] Dados sensíveis não são logados?
- [ ] Erros não expõem informações internas?
- [ ] Autenticação/autorização estão implementadas?
- [ ] Rate limiting está ativo?
- [ ] CORS está configurado corretamente?
- [ ] Helmet e security headers estão ativos?

#### Penalidades por Violação

**Violação de Security-First resulta em**:
- ⚠️ PR imediatamente bloqueado
- ⚠️ Code review rejeitado
- ⚠️ Retrabalho obrigatório
- ⚠️ Discussão com tech lead sobre o risco

**Em caso de vulnerabilidade crítica em produção**:
- 🚨 Incident response imediato
- 🚨 Post-mortem obrigatório
- 🚨 Atualização de processos

---

### 2. ✅ TDD (Test-Driven Development)

**Princípio**: Testes não são escritos depois do código, eles **GUIAM** o desenvolvimento. Escrever testes primeiro garante código testável, modular e com menos bugs.

#### O que significa TDD?

**Red → Green → Refactor**

```
1. 🔴 RED: Escrever teste que falha
   ↓
2. 🟢 GREEN: Implementar código mínimo para passar
   ↓
3. 🔵 REFACTOR: Melhorar código mantendo testes verdes
   ↓
   (Repetir)
```

#### Práticas Obrigatórias

**Fluxo TDD Correto**:

```typescript
// ===============================================
// PASSO 1: RED - Escrever teste PRIMEIRO
// ===============================================
describe('Email Value Object', () => {
  it('should create valid email', () => {
    const email = Email.create('test@example.com');
    expect(email.toString()).toBe('test@example.com');
  });

  it('should reject invalid email format', () => {
    expect(() => Email.create('not-an-email'))
      .toThrow('Invalid email format');
  });

  it('should normalize to lowercase', () => {
    const email = Email.create('Test@EXAMPLE.COM');
    expect(email.toString()).toBe('test@example.com');
  });

  it('should reject XSS attempt', () => {
    expect(() => Email.create('<script>alert("xss")</script>'))
      .toThrow();
  });
});

// ===============================================
// PASSO 2: GREEN - Implementar código mínimo
// ===============================================
import { z } from 'zod';

const EmailSchema = z.string()
  .email('Invalid email format')
  .max(255)
  .toLowerCase()
  .trim();

export class Email {
  private constructor(public readonly value: string) {}

  static create(email: string): Email {
    const validated = EmailSchema.parse(email);
    return new Email(validated);
  }

  toString(): string {
    return this.value;
  }
}

// ===============================================
// PASSO 3: REFACTOR - Melhorar mantendo verde
// ===============================================
// Adicionar validações extras, extrair constantes, etc.
// MAS: Testes continuam passando!
```

#### Métricas de Cobertura

**Mínimos Obrigatórios**:
- ✅ Cobertura geral: **≥ 80%** (meta: 90%+)
- ✅ Camada de domínio: **≥ 95%**
- ✅ Use cases: **≥ 90%**
- ✅ Handlers: **≥ 80%**

**Tipos de Testes Obrigatórios**:

1. **Unit Tests** (maioria dos testes)
   ```typescript
   // Testar cada Value Object, Entity, Use Case isoladamente
   describe('Username Value Object', () => {
     it('should reject name too short');
     it('should reject invalid characters');
     it('should trim whitespace');
   });
   ```

2. **Integration Tests** (casos críticos)
   ```typescript
   // Testar fluxo completo de use case com dependências reais
   describe('RegisterUserUseCase Integration', () => {
     it('should register user and persist to database');
     it('should reject duplicate email');
   });
   ```

3. **Security Tests** (obrigatório para security-first)
   ```typescript
   describe('Security Tests', () => {
     it('should reject XSS in all text inputs');
     it('should enforce rate limiting');
     it('should require authentication');
   });
   ```

4. **E2E Tests** (smoke tests principais)
   ```typescript
   describe('User Registration E2E', () => {
     it('should complete full registration flow');
   });
   ```

#### Checklist TDD

Antes de criar um PR, verifique:
- [ ] Testes foram escritos **ANTES** do código?
- [ ] Todos os testes estão passando (green)?
- [ ] Cobertura está acima dos mínimos (80%+)?
- [ ] Casos de borda estão testados?
- [ ] Evil inputs (XSS, SQL injection) estão testados?
- [ ] Mock é usado apenas quando necessário?
- [ ] Testes são rápidos (< 100ms cada)?

#### Penalidades por Violação

**Violação de TDD resulta em**:
- ⚠️ PR bloqueado se cobertura < 80%
- ⚠️ Code review rejeitado se não há testes
- ⚠️ Refazer seguindo Red-Green-Refactor

**Código sem testes NÃO entra em produção. Sem exceções.**

---

### 3. 🏗️ DDD (Domain-Driven Design)

**Princípio**: O domínio é o coração da aplicação. Regras de negócio, validações e lógica devem estar **NO DOMÍNIO**, não espalhadas em handlers, controllers ou infraestrutura.

#### O que significa DDD?

**Domínio como Centro**:
```
┌─────────────────────────────────────┐
│          Presentation Layer         │ ← Handlers, Controllers
│  (HTTP, GraphQL, CLI, etc.)         │
├─────────────────────────────────────┤
│         Application Layer           │ ← Use Cases, DTOs
│  (Orchestration, não lógica)        │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │     🏗️ DOMAIN LAYER         │  │ ← Entities, Value Objects
│  │  (Business Logic AQUI)       │  │   Aggregates, Domain Events
│  │  (Validações AQUI)           │  │   Business Rules
│  │  (Invariantes protegidos)    │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│       Infrastructure Layer          │ ← Repositories, External APIs
│  (Database, Email, etc.)            │   File System, etc.
└─────────────────────────────────────┘
```

#### Building Blocks do DDD

**1. Value Objects** (SEMPRE usar para primitivos)

```typescript
// ✅ CORRETO - Value Object
class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    // Validação acontece AQUI no domínio
    const validated = EmailSchema.parse(email);
    return new Email(validated);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

// ❌ INCORRETO - String primitiva
type Email = string; // Sem validação, sem proteção
```

**Características de Value Objects**:
- ✅ Imutável (sem setters)
- ✅ Validação no construtor/factory
- ✅ Equality por valor (não por referência)
- ✅ Self-validating (sempre em estado válido)

**2. Entities** (Identidade única)

```typescript
// ✅ CORRETO - Entity
export class User {
  private constructor(
    public readonly id: UserId,        // Value Object
    public readonly email: Email,      // Value Object
    public readonly name: Username,    // Value Object
    private readonly createdAt: Date
  ) {}

  static create(data: {
    email: string;
    name: string;
  }): User {
    return new User(
      UserId.generate(),               // Gera UUID seguro
      Email.create(data.email),        // Valida email
      Username.create(data.name),      // Valida nome
      new Date()
    );
  }

  // Métodos de domínio (business logic)
  changeName(newName: string): User {
    const validatedName = Username.create(newName);
    return new User(this.id, this.email, validatedName, this.createdAt);
  }

  // Getters calculados (derived state)
  isRecent(): boolean {
    const daysSinceCreation = (Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceCreation <= 7;
  }

  toJSON() {
    return {
      id: this.id.toString(),
      email: this.email.toString(),
      name: this.name.toString(),
      createdAt: this.createdAt.toISOString()
    };
  }
}

// ❌ INCORRETO - Anemic Domain Model
class User {
  constructor(
    public id: string,       // Exposto publicamente
    public email: string,    // Sem validação
    public name: string      // Pode ser mutado livremente
  ) {}
  // Sem business logic, apenas getter/setters
}
```

**3. Aggregates** (Consistência de transação)

```typescript
// User é um Aggregate Root
// Garante consistência interna de todas as suas entidades e value objects
class User {
  private constructor(
    public readonly id: UserId,
    private email: Email,
    private name: Username,
    private orders: Order[]  // Entidades relacionadas
  ) {}

  // Toda modificação passa pelo Aggregate Root
  addOrder(order: Order): void {
    // Regra de negócio: usuário pode ter no máximo 10 pedidos ativos
    if (this.orders.filter(o => o.isActive()).length >= 10) {
      throw new DomainError('User has reached maximum active orders');
    }
    this.orders.push(order);
  }
}
```

**4. Domain Events** (Comunicação entre contextos)

```typescript
// Event disparado quando algo importante acontece no domínio
export class UserRegisteredEvent extends Event {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly registeredAt: Date
  ) {
    super();
  }
}

// No use case
const user = User.create({ email, name });
await repository.save(user);

// Dispara evento de domínio
eventPublisher.publish(new UserRegisteredEvent(
  user.id.toString(),
  user.email.toString(),
  new Date()
));
```

**5. Repositories** (Persistência abstrata)

```typescript
// Port (Interface no domínio)
export interface UserRepositoryPort {
  save(user: User): Promise<void>;
  findById(id: UserId): Promise<User | null>;
  findByEmail(email: Email): Promise<User | null>;
}

// Adapter (Implementação na infraestrutura)
export class InMemoryUserRepository implements UserRepositoryPort {
  private users = new Map<string, User>();

  async save(user: User): Promise<void> {
    this.users.set(user.id.toString(), user);
  }

  async findById(id: UserId): Promise<User | null> {
    return this.users.get(id.toString()) || null;
  }
}
```

#### Checklist DDD

Antes de criar um PR, verifique:
- [ ] Lógica de negócio está NO DOMÍNIO (não em handlers)?
- [ ] Value Objects são usados para todos os primitivos?
- [ ] Entities não expõem setters públicos?
- [ ] Validações acontecem no domínio?
- [ ] Factory methods são usados para criação?
- [ ] Repositories são interfaces (ports)?
- [ ] Domain events são usados para comunicação?
- [ ] Linguagem ubíqua é respeitada?

#### Anti-patterns a Evitar

**❌ Anemic Domain Model** (Modelo Anêmico)
```typescript
// ❌ INCORRETO - Apenas dados, sem comportamento
class User {
  id: string;
  email: string;
  name: string;
}

// Lógica está no service (ERRADO!)
class UserService {
  validateEmail(email: string) { ... }
  validateName(name: string) { ... }
}
```

**✅ Rich Domain Model** (Modelo Rico)
```typescript
// ✅ CORRETO - Dados + Comportamento + Invariantes
class User {
  private constructor(
    public readonly id: UserId,
    private email: Email,    // Já validado
    private name: Username   // Já validado
  ) {}

  static create(data: CreateUserData): User {
    // Validação no factory method
    return new User(
      UserId.generate(),
      Email.create(data.email),
      Username.create(data.name)
    );
  }

  changeName(newName: string): User {
    // Business logic no domínio
    return new User(this.id, this.email, Username.create(newName));
  }
}
```

**❌ Logic in Handlers**
```typescript
// ❌ INCORRETO - Validação no handler
app.post('/users', (req, res) => {
  if (!req.body.email.includes('@')) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  // ...
});
```

**✅ Logic in Domain**
```typescript
// ✅ CORRETO - Validação no domínio
app.post('/users', async (req, res) => {
  try {
    const user = User.create({
      email: req.body.email,  // Valida no domínio
      name: req.body.name     // Valida no domínio
    });
    await repository.save(user);
    res.status(201).json(user.toJSON());
  } catch (error) {
    // Error handling
  }
});
```

---

## 🔄 Integração dos Pilares

Os três pilares **NÃO SÃO INDEPENDENTES**, eles se reforçam mutuamente:

```
🔒 Security-First
     ↓
     Requer validação rigorosa
     ↓
🏗️ DDD (Value Objects validam automaticamente)
     ↓
     Precisa ser testável
     ↓
✅ TDD (Testes garantem que validações funcionam)
     ↓
     Detecta vulnerabilidades cedo
     ↓
🔒 Security-First (ciclo continua)
```

### Exemplo Completo Integrando os 3 Pilares

```typescript
// ===============================================
// 1. TDD: Escrever testes PRIMEIRO
// ===============================================
describe('User Registration', () => {
  describe('Security Tests', () => {
    it('should reject invalid email format', () => {
      expect(() => Email.create('not-an-email')).toThrow();
    });

    it('should reject XSS in name', () => {
      expect(() => Username.create('<script>alert("xss")</script>')).toThrow();
    });

    it('should normalize email to lowercase', () => {
      const email = Email.create('Test@EXAMPLE.COM');
      expect(email.toString()).toBe('test@example.com');
    });
  });

  describe('Business Rules', () => {
    it('should generate secure UUID for user ID', () => {
      const user = User.create({ email: 'test@example.com', name: 'John' });
      expect(user.id.toString()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should reject duplicate email', async () => {
      const repo = new InMemoryUserRepository();
      const useCase = new RegisterUserUseCase(repo);

      await useCase.Execute({ email: 'test@example.com', name: 'John' });

      await expect(
        useCase.Execute({ email: 'test@example.com', name: 'Jane' })
      ).rejects.toThrow(ConflictError);
    });
  });
});

// ===============================================
// 2. DDD: Implementar domínio rico
// ===============================================

// Value Object com validação (Security-First)
class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    const schema = z.string()
      .email('Invalid email format')
      .max(255)
      .toLowerCase()
      .trim();

    const validated = schema.parse(email);
    return new Email(validated);
  }

  toString(): string {
    return this.value;
  }
}

// Entity com factory method
class User {
  private constructor(
    public readonly id: UserId,
    public readonly email: Email,
    public readonly name: Username
  ) {}

  static create(data: { email: string; name: string }): User {
    // Validação automática via Value Objects
    return new User(
      UserId.generate(),          // UUID seguro (Security-First)
      Email.create(data.email),   // Valida email
      Username.create(data.name)  // Valida nome
    );
  }

  toJSON() {
    return {
      id: this.id.toString(),
      email: this.email.toString(),
      name: this.name.toString()
    };
  }
}

// Use Case com regras de negócio
class RegisterUserUseCase {
  constructor(private readonly repo: UserRepositoryPort) {}

  async Execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
    // Verificar duplicação (Security-First)
    const existing = await this.repo.findByEmail(Email.create(input.email));
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    // Criar usuário (DDD)
    const user = User.create({
      email: input.email,
      name: input.name
    });

    await this.repo.save(user);

    return { user };
  }
}

// ===============================================
// 3. Security-First: Handler seguro
// ===============================================
app.post('/api/users', authMiddleware, async (req, res) => {
  try {
    const output = await useCase.Execute({
      email: req.body.email,
      name: req.body.name
    });

    logger.info('User registered', {
      userId: output.user.id.toString(),
      ip: req.ip
    });

    res.status(201).json(output.user.toJSON());
  } catch (error) {
    if (error instanceof ConflictError) {
      return res.status(409).json({ error: error.message });
    }

    if (error instanceof ZodError) {
      return res.status(400).json({ error: 'Validation failed' });
    }

    logger.error('Error registering user', {
      error: error instanceof Error ? error.message : 'Unknown',
      ip: req.ip
    });

    res.status(500).json({ error: 'Internal Server Error' });
  }
});
```

---

## ✅ Checklist de Code Review

Para aprovar um PR, **TODOS** os itens devem estar marcados:

### 🔒 Security-First
- [ ] Todas as entradas são validadas?
- [ ] Value Objects são usados (não primitivos)?
- [ ] Dados sensíveis não são logados?
- [ ] Erros não expõem detalhes internos?
- [ ] Autenticação/autorização implementadas?

### ✅ TDD
- [ ] Testes foram escritos ANTES do código?
- [ ] Cobertura >= 80%?
- [ ] Testes de segurança incluídos?
- [ ] Evil inputs testados?
- [ ] Todos os testes passando?

### 🏗️ DDD
- [ ] Lógica de negócio no domínio?
- [ ] Value Objects para primitivos?
- [ ] Entities imutáveis (sem setters públicos)?
- [ ] Factory methods para criação?
- [ ] Repositories são interfaces?

---

## 🚨 Consequências de Violação

**Violação de qualquer pilar resulta em**:
1. ⚠️ PR **BLOQUEADO** imediatamente
2. ⚠️ Code review **REJEITADO**
3. ⚠️ Retrabalho obrigatório
4. ⚠️ Discussão com tech lead

**Violações repetidas**:
1. 🚨 Sessão de pair programming obrigatória
2. 🚨 Re-treinamento nos pilares
3. 🚨 Review adicional de PRs por 2 semanas

**Em caso de vulnerabilidade crítica em produção**:
1. 🔥 Incident response imediato
2. 🔥 Hotfix em < 1 hora
3. 🔥 Post-mortem completo
4. 🔥 Atualização de processos

---

## 📚 Recursos de Aprendizado

### Security-First
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Security Guidelines](./security-guidelines.md)

### TDD
- [Test Driven Development by Kent Beck](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530)
- [Growing Object-Oriented Software, Guided by Tests](https://www.amazon.com/Growing-Object-Oriented-Software-Guided-Tests/dp/0321503627)

### DDD
- [Domain-Driven Design by Eric Evans](https://www.amazon.com/Domain-Driven-Design-Tackling-Complexity-Software/dp/0321125215)
- [Implementing Domain-Driven Design by Vaughn Vernon](https://www.amazon.com/Implementing-Domain-Driven-Design-Vaughn-Vernon/dp/0321834577)
- [DDD Patterns in TypeScript](https://khalilstemmler.com/articles/categories/domain-driven-design/)

---

## ✅ Conclusão

```
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║  Os pilares NÃO SÃO NEGOCIÁVEIS                           ║
║                                                            ║
║  🔒 Security-First: Segurança em primeiro lugar, sempre   ║
║  ✅ TDD: Testes antes do código, sempre                   ║
║  🏗️ DDD: Domínio rico, lógica no lugar certo, sempre     ║
║                                                            ║
║  Qualquer código que violar esses pilares será rejeitado  ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
```

**Lembre-se**:
- Pilares não são apenas guidelines, são **requisitos**
- Violações não são aceitáveis, mesmo "temporariamente"
- A qualidade e segurança do projeto dependem desses pilares
- Quando em dúvida, pergunte ao tech lead ANTES de implementar

---

**Documento gerado em**: 2026-02-08
**Última atualização**: 2026-02-08
**Versão**: 1.0.0
**Status**: 🔒 IMUTÁVEL
