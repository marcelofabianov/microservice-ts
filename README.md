# Notebook API

API RESTful desenvolvida com Node.js, Express e TypeScript seguindo os princípios de **Security-First**, **Test-Driven Development (TDD)** e **Domain-Driven Design (DDD)**.

## 📋 Índice

- [Pilares do Projeto](#-pilares-do-projeto)
- [Tecnologias](#-tecnologias)
- [Requisitos](#-requisitos)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Executando a Aplicação](#-executando-a-aplicação)
- [Testes](#-testes)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Padrões de Código](#-padrões-de-código)
- [Segurança](#-segurança)
- [Documentação](#-documentação)
- [Contribuindo](#-contribuindo)

## 🎯 Pilares do Projeto

Este projeto é construído sobre três pilares **IMUTÁVEIS**:

### 1. Security-First
Segurança é a principal preocupação em todas as decisões. Cada linha de código é analisada através de uma lente de segurança.

### 2. Test-Driven Development (TDD)
Testes são escritos ANTES da implementação. Seguimos o ciclo Red → Green → Refactor religiosamente.

### 3. Domain-Driven Design (DDD)
A integridade do modelo de domínio é primordial. Utilizamos Value Objects, Entities, Aggregates e mantemos a linguagem do domínio.

Para mais detalhes, veja [`_docs/project-pillars.md`](_docs/project-pillars.md).

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **TypeScript** - Tipagem estática
- **Express** - Framework web
- **Jest** - Framework de testes
- **Zod** - Validação de schemas
- **Winston** - Logger seguro com mascaramento de dados sensíveis
- **Helmet** - Middlewares de segurança HTTP
- **CORS** - Controle de Cross-Origin Resource Sharing
- **Express Rate Limit** - Proteção contra ataques de força bruta

## 📦 Requisitos

- Node.js >= 18.x
- npm >= 9.x

## 🔧 Instalação

```bash
# Clone o repositório
git clone <repository-url>

# Entre no diretório
cd notebook

# Instale as dependências
npm install
```

## ⚙️ Configuração

Crie um arquivo `.env` na raiz do projeto:

```env
# Application
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug

# Security
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🏃 Executando a Aplicação

### Desenvolvimento

```bash
npm run dev
```

### Produção

```bash
# Build
npm run build

# Start
npm start
```

A API estará disponível em `http://localhost:3000`.

### Endpoints

- **GET** `/health` - Health check
- **POST** `/api/users` - Registrar novo usuário

## 🧪 Testes

```bash
# Rodar todos os testes
npm test

# Rodar testes em modo watch
npm run test:watch

# Rodar testes com coverage
npm run test:coverage
```

### Cobertura de Testes

Mantemos cobertura de testes acima de 90% em todos os módulos.

## 📁 Estrutura do Projeto

```
.
├── _docs/                      # Documentação do projeto
│   ├── project-pillars.md      # Pilares do projeto (IMUTÁVEL)
│   ├── security-audit-report.md
│   ├── security-guidelines.md
│   └── security-implementation-plan.md
├── src/
│   ├── core/                   # Infraestrutura core
│   │   ├── event/              # Sistema de eventos
│   │   │   ├── event.ts
│   │   │   ├── port/
│   │   │   └── adapter/
│   │   ├── logger/             # Logger seguro
│   │   │   └── logger.ts
│   │   ├── middleware/         # Middlewares de segurança
│   │   │   └── security.middleware.ts
│   │   ├── database/           # Configuração de banco de dados
│   │   ├── di/                 # Dependency Injection
│   │   │   ├── app.ts
│   │   │   └── user.ts
│   │   └── usecase/            # Interfaces de use cases
│   ├── user/                   # Domínio de usuário
│   │   ├── domain/             # Camada de domínio
│   │   │   ├── user.ts         # Entity
│   │   │   ├── value-objects/
│   │   │   │   ├── email.ts
│   │   │   │   ├── username.ts
│   │   │   │   └── user-id.ts
│   │   │   └── event/          # Domain Events
│   │   ├── usecase/            # Casos de uso
│   │   │   ├── create-user.ts
│   │   │   ├── register-user.ts
│   │   │   ├── get-user.ts
│   │   │   └── update-user.ts
│   │   ├── port/               # Interfaces (portas)
│   │   │   ├── repository.ts
│   │   │   └── usecase.ts
│   │   ├── adapter/            # Adaptadores
│   │   │   └── http/
│   │   │       └── register-user.handler.ts
│   │   ├── storage/            # Implementação de repositórios
│   │   │   └── in-memory-user-repository.ts
│   │   ├── hook/               # Hooks de use cases
│   │   └── subscriber/         # Event subscribers
│   └── main.ts                 # Entry point
├── logs/                       # Logs da aplicação (gitignored)
├── .env                        # Variáveis de ambiente (gitignored)
├── CLAUDE.md                   # Regras de desenvolvimento
├── README.md                   # Este arquivo
├── package.json
├── tsconfig.json
├── jest.config.js
├── eslint.config.js
└── .prettierrc
```

## 💻 Padrões de Código

### Value Objects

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

```typescript
export class RegisterUserUseCase implements RegisterUserUseCasePort {
  constructor(private readonly repo: RegisterUserRepositoryPort) {}

  async Execute(input: RegisterUserUseCaseInput): Promise<RegisterUserUseCaseOutput> {
    const user = User.create({
      name: input.name,
      email: input.email
    });
    await this.repo.registerUser(user);
    return { user };
  }
}
```

## 🔒 Segurança

### Medidas de Segurança Implementadas

- ✅ **Validação de Entrada**: Todas as entradas são validadas usando Zod schemas
- ✅ **IDs Seguros**: Geração de IDs usando `crypto.randomUUID()`
- ✅ **Rate Limiting**: Proteção contra ataques de força bruta
- ✅ **Helmet**: Headers HTTP seguros
- ✅ **CORS**: Configuração estrita de origens permitidas
- ✅ **Logger Seguro**: Mascaramento automático de dados sensíveis
- ✅ **Content Security Policy**: CSP headers configurados
- ✅ **HSTS**: HTTP Strict Transport Security habilitado
- ✅ **XSS Protection**: Proteção contra Cross-Site Scripting
- ✅ **SQL Injection Prevention**: Validação de caracteres suspeitos

### Vulnerabilidades Conhecidas

Para lista completa de vulnerabilidades identificadas e corrigidas, veja [`_docs/security-audit-report.md`](_docs/security-audit-report.md).

## 📚 Documentação

Toda documentação detalhada está disponível na pasta [`_docs/`](_docs/):

- **[project-pillars.md](_docs/project-pillars.md)** - Pilares do projeto (IMUTÁVEL)
- **[security-audit-report.md](_docs/security-audit-report.md)** - Relatório de auditoria de segurança
- **[security-guidelines.md](_docs/security-guidelines.md)** - Guia completo de práticas de segurança
- **[security-implementation-plan.md](_docs/security-implementation-plan.md)** - Plano de implementação em sprints

## 🤝 Contribuindo

### Pré-requisitos

Antes de fazer qualquer commit, você DEVE:

1. **Compilar TypeScript sem erros**
   ```bash
   npx tsc --noEmit
   ```

2. **Passar no ESLint**
   ```bash
   npx eslint "src/**/*.ts"
   ```

3. **Todos os testes passando**
   ```bash
   npm test
   ```

4. **Remover comentários excessivos**

### Fluxo de Trabalho TDD

1. **Red Phase** - Escrever teste que falha
2. **Green Phase** - Fazer o teste passar
3. **Refactor Phase** - Melhorar o código mantendo testes verdes

### Padrão de Commits

Seguimos o padrão de commits convencionais:

```
<type>: <short description>

- Bullet point with detail
- Another detail

Tests: X passing
```

**Types**: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`

### Exemplo de Commit

```
feat: add email validation to User entity

- Implement Email Value Object with Zod validation
- Add security checks for XSS and SQL injection patterns
- Validate email format and length
- Add comprehensive test suite

Tests: 50 passing
```

### Regras Importantes

- ❌ NUNCA commitar com erros de TypeScript
- ❌ NUNCA commitar com warnings de ESLint
- ❌ NUNCA commitar com testes falhando
- ❌ NUNCA commitar arquivos .env ou logs
- ✅ SEMPRE escrever testes ANTES da implementação
- ✅ SEMPRE seguir os padrões DDD
- ✅ SEMPRE pensar em segurança primeiro

Para mais detalhes sobre regras de desenvolvimento, veja [`CLAUDE.md`](CLAUDE.md).

## 📝 Licença

Este projeto é privado e confidencial.

## 👥 Autores

- Marcelo Fabiano

---

**Nota**: Este projeto segue rigorosamente os princípios de Security-First, TDD e DDD. Essas práticas não são sugestões—são requisitos.
