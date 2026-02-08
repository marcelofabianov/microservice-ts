# Security Implementation Plan - Notebook Project

**Versão**: 1.0.0
**Data de Criação**: 2026-02-08
**Duração Estimada Total**: 6 semanas
**Equipe Recomendada**: 2-3 desenvolvedores

---

## 📋 Visão Geral

Este plano detalha a implementação das correções de segurança identificadas no [Security Audit Report](./security-audit-report.md), organizadas em 4 sprints de 1-2 semanas cada.

### Objetivos
- ✅ Corrigir todas as 15 vulnerabilidades identificadas
- ✅ Implementar camadas de segurança defense-in-depth
- ✅ Estabelecer práticas de desenvolvimento seguro
- ✅ Criar pipeline de segurança contínua

### Métricas de Sucesso
- 🎯 100% das vulnerabilidades críticas resolvidas
- 🎯 0 vulnerabilidades críticas em produção
- 🎯 Cobertura de testes de segurança > 80%
- 🎯 Tempo de resposta a incidentes < 1 hora

---

## 🏃 SPRINT 1: Fundação de Segurança (Semana 1)

**Duração**: 5 dias úteis
**Foco**: Vulnerabilidades críticas e infraestrutura base
**Prioridade**: 🔴 CRÍTICO

### 📦 Tarefas

#### 1.1. Setup de Ambiente e Dependências
**Estimativa**: 4 horas
**Responsável**: DevOps/Backend Lead

**Ações**:
```bash
# Instalar dependências de segurança
npm install --save-dev \
  @types/bcrypt \
  @types/jsonwebtoken \
  @types/validator

npm install \
  dotenv \
  helmet \
  cors \
  express-rate-limit \
  validator \
  zod \
  bcrypt \
  jsonwebtoken \
  uuid \
  winston
```

**Arquivos Criados**:
- `.env.example`
- `.env` (local, não commitado)

**Conteúdo `.env.example`**:
```env
# Application
NODE_ENV=development
PORT=3000

# Security
JWT_SECRET=your-secret-key-here-minimum-32-characters
JWT_EXPIRATION=1h

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

**Definition of Done**:
- [ ] Todas as dependências instaladas
- [ ] `.env.example` criado e documentado
- [ ] `.env` local configurado (gitignored)
- [ ] `package.json` atualizado

---

#### 1.2. Atualizar .gitignore
**Estimativa**: 30 minutos
**Responsável**: Qualquer desenvolvedor

**Arquivo**: `.gitignore`

```gitignore
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment Variables
.env
.env.local
.env.development
.env.test
.env.production
.env.*.local
!.env.example

# Secrets & Credentials
secrets/
credentials/
*.key
*.pem
*.p12
*.pfx
*.cert
*.crt
.npmrc

# Logs
logs/
*.log
npm-debug.log*
combined.log
error.log

# OS Files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo
*.swn
*~
.project
.classpath
.settings/

# Build Output
dist/
build/
out/
*.tsbuildinfo

# Testing
coverage/
.nyc_output/
*.lcov

# Temporary Files
tmp/
temp/
*.tmp
*.bak
*.cache

# Documentation Build
_docs/build/
```

**Definition of Done**:
- [ ] `.gitignore` atualizado
- [ ] Verificar que nenhum arquivo sensível está commitado
- [ ] Rodar `git status` para confirmar

---

#### 1.3. Implementar Validação de Entrada (Zod)
**Estimativa**: 8 horas
**Responsável**: Backend Developer 1

**Vulnerabilidade**: #1 - CWE-20

**Arquivos a Modificar**:

**1. Criar**: `src/user/domain/value-objects/email.ts`
```typescript
import { z } from 'zod';

const EmailSchema = z.string()
  .email('Invalid email format')
  .max(255, 'Email too long')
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
```

**2. Criar**: `src/user/domain/value-objects/username.ts`
```typescript
import { z } from 'zod';

const UsernameSchema = z.string()
  .min(2, 'Name too short')
  .max(100, 'Name too long')
  .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, 'Invalid characters in name')
  .trim();

export class Username {
  private constructor(public readonly value: string) {}

  static create(name: string): Username {
    const validated = UsernameSchema.parse(name);
    return new Username(validated);
  }

  toString(): string {
    return this.value;
  }
}
```

**3. Criar**: `src/user/domain/value-objects/user-id.ts`
```typescript
import { randomUUID } from 'crypto';
import { z } from 'zod';

const UserIdSchema = z.string().uuid('Invalid user ID format');

export class UserId {
  private constructor(public readonly value: string) {}

  static create(id?: string): UserId {
    const validated = UserIdSchema.parse(id || randomUUID());
    return new UserId(validated);
  }

  static generate(): UserId {
    return new UserId(randomUUID());
  }

  toString(): string {
    return this.value;
  }
}
```

**4. Atualizar**: `src/user/domain/user.ts`
```typescript
import { UserId } from './value-objects/user-id';
import { Username } from './value-objects/username';
import { Email } from './value-objects/email';

export class User {
  private constructor(
    public readonly id: UserId,
    public readonly name: Username,
    public readonly email: Email,
  ) {}

  static create(data: {
    id?: string;
    name: string;
    email: string;
  }): User {
    return new User(
      UserId.create(data.id),
      Username.create(data.name),
      Email.create(data.email)
    );
  }

  toJSON() {
    return {
      id: this.id.toString(),
      name: this.name.toString(),
      email: this.email.toString(),
    };
  }
}
```

**5. Atualizar**: `src/user/usecase/register-user.ts`
```typescript
import { User } from "@user/domain/user";
import { RegisterUserRepositoryPort } from "@/user/port/repository";
import { RegisterUserUseCaseInput, RegisterUserUseCaseOutput, RegisterUserUseCasePort } from "@/user/port/usecase";

export class RegisterUserUseCase implements RegisterUserUseCasePort {
  constructor(private readonly repo: RegisterUserRepositoryPort) {}

  async Execute(input: RegisterUserUseCaseInput): Promise<RegisterUserUseCaseOutput> {
    // Validação ocorre no User.create()
    const user = User.create({
      name: input.name,
      email: input.email
    });

    await this.repo.registerUser(user);
    return { user };
  }
}
```

**Testes Unitários**: `src/user/domain/user.test.ts`
```typescript
import { User } from './user';

describe('User Domain Entity', () => {
  describe('Validation', () => {
    it('should create valid user', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'john@example.com'
      });

      expect(user.name.toString()).toBe('John Doe');
      expect(user.email.toString()).toBe('john@example.com');
    });

    it('should reject invalid email', () => {
      expect(() => {
        User.create({
          name: 'John Doe',
          email: 'not-an-email'
        });
      }).toThrow('Invalid email format');
    });

    it('should reject short name', () => {
      expect(() => {
        User.create({
          name: 'J',
          email: 'john@example.com'
        });
      }).toThrow('Name too short');
    });

    it('should reject name with invalid characters', () => {
      expect(() => {
        User.create({
          name: '<script>alert("xss")</script>',
          email: 'john@example.com'
        });
      }).toThrow('Invalid characters in name');
    });

    it('should sanitize email to lowercase', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'John@EXAMPLE.COM'
      });

      expect(user.email.toString()).toBe('john@example.com');
    });
  });
});
```

**Definition of Done**:
- [ ] Value Objects criados com validação Zod
- [ ] User entity refatorada
- [ ] Todos os use cases atualizados
- [ ] Testes unitários passando (> 90% cobertura)
- [ ] Documentação atualizada

---

#### 1.4. Implementar Security Middlewares (Helmet, CORS, Rate Limit)
**Estimativa**: 4 horas
**Responsável**: Backend Developer 2

**Vulnerabilidades**: #5, #9, #10

**Criar**: `src/core/middleware/security.middleware.ts`
```typescript
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { Express } from 'express';

export function setupSecurityMiddlewares(app: Express): void {
  // Helmet - Security Headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    frameguard: {
      action: 'deny'
    }
  }));

  // CORS
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];

  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400
  }));

  // Rate Limiting
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutos
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again later',
    handler: (req, res) => {
      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil(
          (req.rateLimit?.resetTime?.getTime() || Date.now()) / 1000
        )
      });
    }
  });

  app.use('/api/', limiter);

  // Content-Type validation
  app.use('/api/', (req, res, next) => {
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      const contentType = req.headers['content-type'];
      if (!contentType?.includes('application/json')) {
        return res.status(415).json({
          error: 'Unsupported Media Type',
          message: 'Content-Type must be application/json'
        });
      }
    }
    next();
  });
}
```

**Atualizar**: `src/core/di/app.ts`
```typescript
import express from "express";
import dotenv from "dotenv";
import { UserModule } from "@core/di/user";
import { setupSecurityMiddlewares } from "@core/middleware/security.middleware";

dotenv.config();

export function resolveApp() {
  const app = express();

  // Security middlewares (DEVE VIR ANTES de outros middlewares)
  setupSecurityMiddlewares(app);

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  const { httpRegisterUserHandler } = UserModule.resolve();

  // Rotas com prefixo /api
  app.post("/api/users", (req, res) => httpRegisterUserHandler.handle(req, res));

  // Health check
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return app;
}
```

**Atualizar**: `src/main.ts`
```typescript
import dotenv from "dotenv";
import { resolveApp } from "@core/di/app";

dotenv.config();

const PORT = parseInt(process.env.PORT || "3000", 10);
const NODE_ENV = process.env.NODE_ENV || "development";

const app = resolveApp();

app.listen(PORT, () => {
  console.log(`[${NODE_ENV}] Server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
```

**Definition of Done**:
- [ ] Security middlewares implementados
- [ ] Helmet configurado
- [ ] CORS configurado com whitelist
- [ ] Rate limiting ativo
- [ ] Content-Type validation implementada
- [ ] Variáveis de ambiente configuradas
- [ ] Testes de integração passando

---

#### 1.5. Implementar Logger Seguro (Winston)
**Estimativa**: 3 horas
**Responsável**: Backend Developer 1

**Vulnerabilidade**: #11, #12

**Criar**: `src/core/logger/logger.ts`
```typescript
import winston from 'winston';
import path from 'path';

const isProduction = process.env.NODE_ENV === 'production';
const logLevel = process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug');

// Custom format para mascarar dados sensíveis
const maskSensitiveData = winston.format((info) => {
  const sensitiveFields = ['password', 'token', 'authorization', 'secret', 'apiKey'];

  const mask = (obj: any): any => {
    if (typeof obj !== 'object' || obj === null) return obj;

    const masked = { ...obj };
    for (const key in masked) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        masked[key] = '***MASKED***';
      } else if (typeof masked[key] === 'object') {
        masked[key] = mask(masked[key]);
      }
    }
    return masked;
  };

  return mask(info);
});

const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: !isProduction }),
    maskSensitiveData(),
    winston.format.json()
  ),
  defaultMeta: { service: 'notebook-api' },
  transports: [
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

// Console logging apenas em desenvolvimento
if (!isProduction) {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

export { logger };
```

**Criar**: `src/core/logger/index.ts`
```typescript
export { logger } from './logger';
```

**Atualizar**: `src/user/handler/http-register-user.ts`
```typescript
import { Request, Response } from "express";
import { RegisterUserUseCasePort } from "@/user/port/usecase";
import { EventPublisherPort } from "@/core/event";
import { UseCaseRunner } from "@/core/usecase/usecase-runner";
import { registerUserAfterCallback } from "@/user/hook/register-user.after";
import { logger } from "@/core/logger";

export class HttpRegisterUserHandler {
  constructor(
    private readonly useCase: RegisterUserUseCasePort,
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async handle(req: Request, res: Response): Promise<void> {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        logger.warn('Validation failed: missing required fields', {
          ip: req.ip,
          path: req.path
        });
        res.status(400).json({ error: "Name and email are required" });
        return;
      }

      const runner = new UseCaseRunner(this.useCase, this.eventPublisher)
        .addAfter(registerUserAfterCallback);

      const output = await runner.execute({ name, email });

      logger.info('User registered successfully', {
        userId: output.user.id.toString(),
        ip: req.ip
      });

      res.status(201).json(output.user.toJSON());
    } catch (error) {
      logger.error('Error in HttpRegisterUserHandler', {
        error: error instanceof Error ? error.message : 'Unknown error',
        ip: req.ip,
        path: req.path
      });

      res.status(500).json({ error: "Internal Server Error" });
    }
  }
}
```

**Definition of Done**:
- [ ] Winston logger configurado
- [ ] Masking de dados sensíveis implementado
- [ ] Logs estruturados (JSON)
- [ ] Rotation de logs configurado
- [ ] Console.log removidos (substituídos por logger)
- [ ] Testes de logging

---

### 📊 Sprint 1 - Checklist Final

- [ ] Todas as dependências instaladas
- [ ] .env configurado
- [ ] .gitignore atualizado
- [ ] Validação de entrada implementada (Zod)
- [ ] Security middlewares ativos (Helmet, CORS, Rate Limit)
- [ ] Logger seguro implementado (Winston)
- [ ] Testes unitários passando (> 80% cobertura)
- [ ] Testes de integração passando
- [ ] Code review concluído
- [ ] Documentação atualizada

**Vulnerabilidades Resolvidas**: #1, #5, #7, #9, #10, #11, #12, #13

---

## 🏃 SPRINT 2: Autenticação e Autorização (Semana 2)

**Duração**: 5 dias úteis
**Foco**: Controle de acesso e identidade
**Prioridade**: 🔴 CRÍTICO

### 📦 Tarefas

#### 2.1. Implementar Sistema de Autenticação JWT
**Estimativa**: 8 horas
**Responsável**: Backend Developer 1

**Vulnerabilidade**: #4 - CWE-287

**Criar**: `src/core/auth/jwt.service.ts`
```typescript
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
  jti?: string;
}

export class JWTService {
  private readonly secret: string;
  private readonly expiration: string;

  constructor() {
    this.secret = process.env.JWT_SECRET!;
    this.expiration = process.env.JWT_EXPIRATION || '1h';

    if (!this.secret || this.secret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters long');
    }
  }

  generate(payload: Omit<JWTPayload, 'iat' | 'exp' | 'jti'>): string {
    return jwt.sign(
      {
        ...payload,
        jti: randomUUID() // Token ID único
      },
      this.secret,
      {
        expiresIn: this.expiration,
        issuer: 'notebook-api',
        audience: 'notebook-users'
      }
    );
  }

  verify(token: string): JWTPayload {
    try {
      return jwt.verify(token, this.secret, {
        issuer: 'notebook-api',
        audience: 'notebook-users'
      }) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  decode(token: string): JWTPayload | null {
    return jwt.decode(token) as JWTPayload | null;
  }
}
```

**Criar**: `src/core/auth/auth.middleware.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import { JWTService } from './jwt.service';
import { logger } from '@/core/logger';

const jwtService = new JWTService();

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
      };
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      logger.warn('Authentication failed: missing authorization header', {
        ip: req.ip,
        path: req.path
      });
      res.status(401).json({ error: 'Unauthorized', message: 'Missing authorization header' });
      return;
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      logger.warn('Authentication failed: invalid authorization format', {
        ip: req.ip,
        path: req.path
      });
      res.status(401).json({ error: 'Unauthorized', message: 'Invalid authorization format' });
      return;
    }

    const payload = jwtService.verify(token);
    req.user = {
      userId: payload.userId,
      email: payload.email
    };

    next();
  } catch (error) {
    logger.warn('Authentication failed: invalid token', {
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip,
      path: req.path
    });
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token' });
  }
}

// Middleware opcional - permite requisições sem autenticação
export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const [scheme, token] = authHeader.split(' ');
      if (scheme === 'Bearer' && token) {
        const payload = jwtService.verify(token);
        req.user = {
          userId: payload.userId,
          email: payload.email
        };
      }
    }
  } catch {
    // Ignora erros de token em rotas opcionais
  }
  next();
}
```

**Criar**: `src/user/usecase/login-user.ts`
```typescript
import { UserRepositoryPort } from "@/user/port/repository";
import { JWTService } from "@/core/auth/jwt.service";

export interface LoginUserUseCaseInput {
  email: string;
  password: string;
}

export interface LoginUserUseCaseOutput {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export class LoginUserUseCase {
  constructor(
    private readonly repo: UserRepositoryPort,
    private readonly jwtService: JWTService
  ) {}

  async Execute(input: LoginUserUseCaseInput): Promise<LoginUserUseCaseOutput> {
    // TODO: Implementar verificação de senha (Hash com bcrypt)
    // Por enquanto, apenas exemplo básico
    const user = await this.repo.findByEmail(input.email);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const token = this.jwtService.generate({
      userId: user.id.toString(),
      email: user.email.toString()
    });

    return {
      token,
      user: user.toJSON()
    };
  }
}
```

**Atualizar**: `src/core/di/app.ts`
```typescript
import express from "express";
import dotenv from "dotenv";
import { UserModule } from "@core/di/user";
import { setupSecurityMiddlewares } from "@core/middleware/security.middleware";
import { authMiddleware } from "@core/auth/auth.middleware";

dotenv.config();

export function resolveApp() {
  const app = express();

  setupSecurityMiddlewares(app);
  app.use(express.json({ limit: '10mb' }));

  const { httpRegisterUserHandler, httpLoginUserHandler } = UserModule.resolve();

  // Rotas públicas
  app.post("/api/auth/register", (req, res) => httpRegisterUserHandler.handle(req, res));
  app.post("/api/auth/login", (req, res) => httpLoginUserHandler.handle(req, res));

  // Rotas protegidas (requerem autenticação)
  app.get("/api/users", authMiddleware, (req, res) => {
    // Exemplo: listar usuários (protegido)
    res.json({ message: "Protected route", user: req.user });
  });

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return app;
}
```

**Testes**: `src/core/auth/jwt.service.test.ts`
```typescript
import { JWTService } from './jwt.service';

describe('JWTService', () => {
  let jwtService: JWTService;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret-key-minimum-32-characters-long';
    jwtService = new JWTService();
  });

  it('should generate valid JWT token', () => {
    const token = jwtService.generate({
      userId: '123',
      email: 'test@example.com'
    });

    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
  });

  it('should verify valid token', () => {
    const payload = {
      userId: '123',
      email: 'test@example.com'
    };

    const token = jwtService.generate(payload);
    const decoded = jwtService.verify(token);

    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.email).toBe(payload.email);
  });

  it('should reject invalid token', () => {
    expect(() => {
      jwtService.verify('invalid-token');
    }).toThrow('Invalid or expired token');
  });
});
```

**Definition of Done**:
- [ ] JWT Service implementado
- [ ] Auth middleware implementado
- [ ] Login use case criado
- [ ] Rotas protegidas configuradas
- [ ] Testes unitários passando
- [ ] Testes de integração passando
- [ ] Documentação da API atualizada

---

#### 2.2. Implementar Verificação de Duplicação de Email
**Estimativa**: 3 horas
**Responsável**: Backend Developer 2

**Vulnerabilidade**: #8 - CWE-1004

**Atualizar**: `src/user/port/repository.ts`
```typescript
import { User } from "@user/domain/user";

export interface UserRepositoryPort {
  registerUser(user: User): Promise<void>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>; // Adicionar
  findAll(): Promise<User[]>;
  update(user: User): Promise<void>;
  delete(id: string): Promise<void>;
}

export type RegisterUserRepositoryPort = Pick<UserRepositoryPort, "registerUser" | "findByEmail">;
export type GetUserRepositoryPort = Pick<UserRepositoryPort, "findById">;
export type GetAllUsersRepositoryPort = Pick<UserRepositoryPort, "findAll">;
export type UpdateUserRepositoryPort = Pick<UserRepositoryPort, "update">;
export type DeleteUserRepositoryPort = Pick<UserRepositoryPort, "delete">;
```

**Atualizar**: `src/user/storage/in-memory-user-repository.ts`
```typescript
import { User } from "@user/domain/user";
import { UserRepositoryPort } from "@/user/port/repository";
import { logger } from "@/core/logger";

export class InMemoryUserRepository implements UserRepositoryPort {
  private readonly users: Map<string, User> = new Map();
  private readonly emailIndex: Map<string, string> = new Map(); // email -> userId

  async registerUser(user: User): Promise<void> {
    this.users.set(user.id.toString(), user);
    this.emailIndex.set(user.email.toString().toLowerCase(), user.id.toString());

    logger.info('User registered', {
      userId: user.id.toString(),
      action: 'register'
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const userId = this.emailIndex.get(email.toLowerCase());
    if (!userId) return null;
    return this.users.get(userId) || null;
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async update(user: User): Promise<void> {
    if (!this.users.has(user.id.toString())) {
      throw new Error('User not found');
    }

    // Atualizar índice de email se mudou
    const oldUser = this.users.get(user.id.toString())!;
    if (oldUser.email.toString() !== user.email.toString()) {
      this.emailIndex.delete(oldUser.email.toString().toLowerCase());
      this.emailIndex.set(user.email.toString().toLowerCase(), user.id.toString());
    }

    this.users.set(user.id.toString(), user);
    logger.info('User updated', { userId: user.id.toString(), action: 'update' });
  }

  async delete(id: string): Promise<void> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error('User not found');
    }

    this.emailIndex.delete(user.email.toString().toLowerCase());
    this.users.delete(id);
    logger.info('User deleted', { userId: id, action: 'delete' });
  }
}
```

**Criar**: `src/core/errors/conflict.error.ts`
```typescript
export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}
```

**Atualizar**: `src/user/usecase/register-user.ts`
```typescript
import { User } from "@user/domain/user";
import { RegisterUserRepositoryPort } from "@/user/port/repository";
import { RegisterUserUseCaseInput, RegisterUserUseCaseOutput, RegisterUserUseCasePort } from "@/user/port/usecase";
import { ConflictError } from "@/core/errors/conflict.error";

export class RegisterUserUseCase implements RegisterUserUseCasePort {
  constructor(private readonly repo: RegisterUserRepositoryPort) {}

  async Execute(input: RegisterUserUseCaseInput): Promise<RegisterUserUseCaseOutput> {
    // Verificar se email já existe
    const existingUser = await this.repo.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const user = User.create({
      name: input.name,
      email: input.email
    });

    await this.repo.registerUser(user);
    return { user };
  }
}
```

**Atualizar**: `src/user/handler/http-register-user.ts`
```typescript
import { Request, Response } from "express";
import { RegisterUserUseCasePort } from "@/user/port/usecase";
import { EventPublisherPort } from "@/core/event";
import { UseCaseRunner } from "@/core/usecase/usecase-runner";
import { registerUserAfterCallback } from "@/user/hook/register-user.after";
import { logger } from "@/core/logger";
import { ConflictError } from "@/core/errors/conflict.error";
import { ZodError } from "zod";

export class HttpRegisterUserHandler {
  constructor(
    private readonly useCase: RegisterUserUseCasePort,
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async handle(req: Request, res: Response): Promise<void> {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        logger.warn('Validation failed: missing required fields', {
          ip: req.ip,
          path: req.path
        });
        res.status(400).json({ error: "Name and email are required" });
        return;
      }

      const runner = new UseCaseRunner(this.useCase, this.eventPublisher)
        .addAfter(registerUserAfterCallback);

      const output = await runner.execute({ name, email });

      logger.info('User registered successfully', {
        userId: output.user.id.toString(),
        ip: req.ip
      });

      res.status(201).json(output.user.toJSON());
    } catch (error) {
      // Erros específicos
      if (error instanceof ConflictError) {
        logger.warn('Registration failed: email conflict', {
          error: error.message,
          ip: req.ip
        });
        return res.status(409).json({ error: error.message });
      }

      if (error instanceof ZodError) {
        logger.warn('Validation failed', {
          errors: error.errors,
          ip: req.ip
        });
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }

      logger.error('Error in HttpRegisterUserHandler', {
        error: error instanceof Error ? error.message : 'Unknown error',
        ip: req.ip,
        path: req.path
      });

      res.status(500).json({ error: "Internal Server Error" });
    }
  }
}
```

**Testes**: `src/user/usecase/register-user.test.ts`
```typescript
import { RegisterUserUseCase } from './register-user';
import { InMemoryUserRepository } from '@/user/storage/in-memory-user-repository';
import { ConflictError } from '@/core/errors/conflict.error';

describe('RegisterUserUseCase', () => {
  let useCase: RegisterUserUseCase;
  let repository: InMemoryUserRepository;

  beforeEach(() => {
    repository = new InMemoryUserRepository();
    useCase = new RegisterUserUseCase(repository);
  });

  it('should register new user', async () => {
    const input = {
      name: 'John Doe',
      email: 'john@example.com'
    };

    const result = await useCase.Execute(input);

    expect(result.user.name.toString()).toBe(input.name);
    expect(result.user.email.toString()).toBe(input.email);
  });

  it('should reject duplicate email', async () => {
    const input = {
      name: 'John Doe',
      email: 'john@example.com'
    };

    await useCase.Execute(input);

    await expect(
      useCase.Execute(input)
    ).rejects.toThrow(ConflictError);
  });
});
```

**Definition of Done**:
- [ ] findByEmail implementado no repository
- [ ] Verificação de duplicação no use case
- [ ] Error handling adequado
- [ ] Testes unitários passando
- [ ] Testes de integração passando

---

### 📊 Sprint 2 - Checklist Final

- [ ] JWT Service implementado e testado
- [ ] Auth middleware funcionando
- [ ] Rotas protegidas configuradas
- [ ] Verificação de duplicação implementada
- [ ] Error handling melhorado
- [ ] Testes passando (> 85% cobertura)
- [ ] Code review concluído
- [ ] Documentação da API atualizada

**Vulnerabilidades Resolvidas**: #4, #8

---

## 🏃 SPRINT 3: CSRF Protection e Audit Logging (Semana 3-4)

**Duração**: 3 dias úteis
**Foco**: Proteção CSRF e auditoria
**Prioridade**: 🟡 ALTO

### 📦 Tarefas

#### 3.1. Implementar CSRF Protection
**Estimativa**: 4 horas
**Responsável**: Backend Developer 1

**Vulnerabilidade**: #3 - CWE-352

**Instalar dependências**:
```bash
npm install csurf cookie-parser
npm install --save-dev @types/cookie-parser @types/csurf
```

**Criar**: `src/core/middleware/csrf.middleware.ts`
```typescript
import csrf from 'csurf';
import cookieParser from 'cookie-parser';
import { Express } from 'express';

const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  }
});

export function setupCSRFProtection(app: Express): void {
  app.use(cookieParser());

  // CSRF apenas para state-changing operations
  app.use('/api/', (req, res, next) => {
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      return csrfProtection(req, res, next);
    }
    next();
  });

  // Endpoint para obter CSRF token
  app.get('/api/csrf-token', csrfProtection, (req, res) => {
    res.json({ csrfToken: req.csrfToken() });
  });
}
```

**Definition of Done**:
- [ ] CSRF protection implementado
- [ ] Endpoint de CSRF token criado
- [ ] Testes de CSRF passando
- [ ] Documentação atualizada

---

#### 3.2. Implementar Audit Logging
**Estimativa**: 5 horas
**Responsável**: Backend Developer 2

**Vulnerabilidade**: #15 - CWE-778

**Criar**: `src/core/audit/audit-logger.ts`
```typescript
import { logger } from '@/core/logger';

export enum AuditAction {
  USER_LOGIN = 'USER_LOGIN',
  USER_LOGOUT = 'USER_LOGOUT',
  USER_REGISTER = 'USER_REGISTER',
  USER_UPDATE = 'USER_UPDATE',
  USER_DELETE = 'USER_DELETE',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  VALIDATION_FAILED = 'VALIDATION_FAILED'
}

export interface AuditLog {
  action: AuditAction;
  userId?: string;
  ip: string;
  userAgent?: string;
  resource?: string;
  success: boolean;
  details?: Record<string, any>;
}

export class AuditLogger {
  static log(audit: AuditLog): void {
    logger.info('AUDIT', {
      ...audit,
      timestamp: new Date().toISOString()
    });
  }

  static logSuccess(action: AuditAction, data: Partial<AuditLog>): void {
    this.log({
      ...data,
      action,
      success: true,
      ip: data.ip || 'unknown'
    });
  }

  static logFailure(action: AuditAction, data: Partial<AuditLog>): void {
    this.log({
      ...data,
      action,
      success: false,
      ip: data.ip || 'unknown'
    });
  }
}
```

**Atualizar handlers para incluir audit logging**

**Definition of Done**:
- [ ] Audit logger implementado
- [ ] Principais ações auditadas
- [ ] Logs estruturados
- [ ] Testes de audit logging

---

### 📊 Sprint 3 - Checklist Final

- [ ] CSRF protection implementado
- [ ] Audit logging implementado
- [ ] Testes passando
- [ ] Code review concluído
- [ ] Documentação atualizada

**Vulnerabilidades Resolvidas**: #3, #15

---

## 🏃 SPRINT 4: Dependency Audit e Final Hardening (Semana 5-6)

**Duração**: 5 dias úteis
**Foco**: Auditoria de dependências e fortificação final
**Prioridade**: 🟢 MÉDIO

### 📦 Tarefas

#### 4.1. Setup NPM Audit e Dependency Scanning
**Estimativa**: 3 horas
**Responsável**: DevOps/Backend Lead

**Vulnerabilidade**: #14

**Criar**: `.github/workflows/security.yml`
```yaml
name: Security Audit

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 0 * * 0' # Weekly

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run npm audit
        run: npm audit --audit-level=moderate

      - name: Check for outdated packages
        run: npm outdated || true
```

**Atualizar**: `package.json`
```json
{
  "scripts": {
    "audit": "npm audit",
    "audit:fix": "npm audit fix",
    "security:check": "npm audit && npm outdated"
  }
}
```

**Definition of Done**:
- [ ] GitHub Actions configurado
- [ ] npm audit rodando no CI/CD
- [ ] Scripts de segurança adicionados
- [ ] Vulnerabilidades conhecidas resolvidas

---

#### 4.2. Testes de Segurança End-to-End
**Estimativa**: 6 horas
**Responsável**: QA/Backend Team

**Criar**: `tests/security/security.e2e.test.ts`
```typescript
import request from 'supertest';
import { resolveApp } from '@/core/di/app';

describe('Security E2E Tests', () => {
  const app = resolveApp();

  describe('Rate Limiting', () => {
    it('should block after rate limit exceeded', async () => {
      const requests = Array(150).fill(null).map(() =>
        request(app).post('/api/auth/register').send({
          name: 'Test',
          email: 'test@example.com'
        })
      );

      const responses = await Promise.all(requests);
      const rateLimitedCount = responses.filter(r => r.status === 429).length;

      expect(rateLimitedCount).toBeGreaterThan(0);
    });
  });

  describe('XSS Protection', () => {
    it('should reject XSS in name field', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: '<script>alert("xss")</script>',
          email: 'test@example.com'
        });

      expect(response.status).toBe(400);
    });
  });

  describe('Authentication', () => {
    it('should reject requests without token', async () => {
      const response = await request(app)
        .get('/api/users');

      expect(response.status).toBe(401);
    });
  });
});
```

**Definition of Done**:
- [ ] Testes de segurança E2E criados
- [ ] Todos os testes passando
- [ ] Cobertura de segurança > 90%

---

#### 4.3. Documentação Final de Segurança
**Estimativa**: 3 horas
**Responsável**: Tech Lead

**Criar**: `_docs/security-guidelines.md` (ver próximo documento)

**Definition of Done**:
- [ ] Documentação completa
- [ ] Guidelines de segurança documentados
- [ ] Runbook de incidentes criado

---

### 📊 Sprint 4 - Checklist Final

- [ ] Dependency audit configurado
- [ ] Testes de segurança E2E passando
- [ ] Documentação completa
- [ ] Code review final
- [ ] Security audit passou

**Vulnerabilidades Resolvidas**: #14

---

## 📈 Métricas e KPIs

### Métricas de Progresso

| Métrica | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 | Meta |
|---------|----------|----------|----------|----------|------|
| Vulnerabilidades Críticas Resolvidas | 7 | 2 | 0 | 0 | 8 |
| Vulnerabilidades Altas Resolvidas | 1 | 1 | 2 | 0 | 4 |
| Vulnerabilidades Médias Resolvidas | 1 | 0 | 0 | 2 | 3 |
| Cobertura de Testes | 80% | 85% | 88% | 90%+ | 90% |
| Code Review | 100% | 100% | 100% | 100% | 100% |

### Definition of Done - Projeto Completo

- [ ] Todas as 15 vulnerabilidades resolvidas
- [ ] Cobertura de testes > 90%
- [ ] Todos os testes passando (unit, integration, E2E)
- [ ] npm audit sem vulnerabilidades críticas/altas
- [ ] Documentação completa e atualizada
- [ ] Code review 100% aprovado
- [ ] Security audit final passou
- [ ] Deploy em staging realizado
- [ ] Testes de penetração básicos realizados

---

## 🚨 Plano de Contingência

### Se Sprint Atrasar

**Sprint 1 Atrasado**:
- Priorizar apenas vulnerabilidades #1, #2, #5 (validação, ID seguro, rate limit)
- Postergar #7, #13 para Sprint 2
- Reduzir escopo de testes para mínimo aceitável

**Sprint 2 Atrasado**:
- Implementar autenticação básica (pode ser simplificada)
- Postergar features avançadas de autorização
- Manter verificação de duplicação como prioridade

**Sprint 3 Atrasado**:
- CSRF pode ser postergado se usar apenas API (SPA)
- Audit logging simplificado (apenas eventos críticos)

**Sprint 4 Atrasado**:
- Dependency audit pode ser manual inicialmente
- Testes E2E podem ser reduzidos ao escopo mínimo

---

## 📚 Referências e Recursos

### Documentação Técnica
- [Security Audit Report](./security-audit-report.md)
- [Security Guidelines](./security-guidelines.md)

### Bibliotecas Utilizadas
- [Zod](https://zod.dev/) - Schema validation
- [Helmet](https://helmetjs.github.io/) - Security headers
- [Winston](https://github.com/winstonjs/winston) - Logging
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) - JWT
- [express-rate-limit](https://github.com/nfriedly/express-rate-limit) - Rate limiting

### Guias de Segurança
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)

---

**Documento gerado em**: 2026-02-08
**Última atualização**: 2026-02-08
**Versão**: 1.0.0
