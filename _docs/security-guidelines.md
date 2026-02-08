# Security Guidelines - Notebook Project

**Versão**: 1.0.0
**Data de Criação**: 2026-02-08
**Aplicabilidade**: Todo o time de desenvolvimento

---

## 🎯 Objetivo

Este documento estabelece as diretrizes de segurança que **DEVEM** ser seguidas por todos os desenvolvedores do projeto Notebook. A segurança é um dos pilares fundamentais do projeto e não pode ser negligenciada.

---

## 🏛️ Pilares do Projeto

Este projeto é guiado por três pilares fundamentais que **NUNCA** devem ser ignorados:

### 1. 🔒 Security-First
- Segurança não é opcional, é requisito
- Considerar implicações de segurança em TODA decisão de design
- Code review obrigatório com foco em segurança
- Validação e sanitização em todas as camadas

### 2. ✅ TDD (Test-Driven Development)
- Escrever testes ANTES do código de produção
- Cobertura mínima de 80% (meta: 90%+)
- Testes de segurança são obrigatórios
- Red → Green → Refactor

### 3. 🏗️ DDD (Domain-Driven Design)
- Domínio no centro da arquitetura
- Value Objects para garantir invariantes
- Bounded Contexts bem definidos
- Linguagem ubíqua compartilhada

**⚠️ IMPORTANTE**: Qualquer código que violar esses pilares será rejeitado no code review.

---

## 🔐 Princípios de Segurança

### Defense in Depth
Implementar múltiplas camadas de segurança:
```
Client → Network → Application → Business Logic → Data
   ↓         ↓           ↓              ↓           ↓
  SSL     Firewall    Validation    AuthZ       Encryption
         Rate Limit    Sanitize     Domain      Access Control
         CORS          Type Check    Rules      Audit Log
```

### Principle of Least Privilege
- Conceder apenas as permissões mínimas necessárias
- Usuários, processos e sistemas devem ter acesso limitado
- Negar por padrão, permitir explicitamente

### Fail Securely
- Erros devem falhar de forma segura
- Não expor informações sensíveis em mensagens de erro
- Log de falhas de segurança para auditoria

### Zero Trust
- Nunca confiar, sempre verificar
- Validar todas as entradas, mesmo de fontes "confiáveis"
- Autenticar e autorizar em cada camada

---

## ✅ Checklist de Segurança por Camada

### 🌐 HTTP/API Layer

**OBRIGATÓRIO**:
- [ ] Helmet configurado (security headers)
- [ ] CORS configurado com whitelist específica
- [ ] Rate limiting ativo em todos os endpoints
- [ ] Content-Type validation
- [ ] Request size limits configurados
- [ ] HTTPS em produção (nunca HTTP)
- [ ] CSRF protection para state-changing operations

**Exemplo**:
```typescript
// ✅ CORRETO
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// ❌ INCORRETO
app.use(cors()); // Permite todas as origens
// Sem rate limiting
```

---

### 🔑 Authentication & Authorization

**OBRIGATÓRIO**:
- [ ] JWT com secret forte (> 32 caracteres)
- [ ] Tokens com expiração apropriada
- [ ] Refresh tokens seguros
- [ ] Logout invalida tokens
- [ ] Password hashing com bcrypt (cost factor >= 10)
- [ ] MFA para operações sensíveis (futuro)

**Exemplo**:
```typescript
// ✅ CORRETO
const hashedPassword = await bcrypt.hash(password, 12);
const token = jwt.sign(payload, strongSecret, { expiresIn: '1h' });

// ❌ INCORRETO
const token = jwt.sign(payload, 'secret'); // Secret fraco, sem expiração
```

**NUNCA**:
- ❌ Armazenar senhas em plaintext
- ❌ Usar Math.random() para tokens
- ❌ Tokens sem expiração
- ❌ Secrets hardcoded no código

---

### 📝 Input Validation & Sanitization

**OBRIGATÓRIO**:
- [ ] Validar TODAS as entradas (req.body, req.params, req.query)
- [ ] Usar schema validation (Zod, Joi, class-validator)
- [ ] Whitelist de caracteres permitidos
- [ ] Sanitizar HTML/scripts
- [ ] Validar tipos de dados
- [ ] Limitar comprimento de strings

**Exemplo**:
```typescript
// ✅ CORRETO - Domain Layer
const EmailSchema = z.string().email().max(255).toLowerCase().trim();

class Email {
  private constructor(public readonly value: string) {}

  static create(email: string): Email {
    const validated = EmailSchema.parse(email); // Throws se inválido
    return new Email(validated);
  }
}

// ❌ INCORRETO
class User {
  constructor(public email: string) {} // Sem validação
}
```

**Regras de Validação**:
```typescript
// Email
z.string().email().max(255).toLowerCase().trim()

// Nome
z.string().min(2).max(100).regex(/^[a-zA-ZÀ-ÿ\s'-]+$/).trim()

// UUID
z.string().uuid()

// Senha (durante registro)
z.string().min(8).max(128).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
```

**NUNCA**:
- ❌ Confiar em inputs do cliente
- ❌ Validar apenas no frontend
- ❌ Aceitar HTML/scripts sem sanitização
- ❌ Usar eval() ou Function() com input de usuário

---

### 🏗️ Domain Layer (DDD)

**OBRIGATÓRIO**:
- [ ] Value Objects para todos os tipos primitivos
- [ ] Invariantes protegidos pelo domínio
- [ ] Factory methods para criação validada
- [ ] Encapsulamento de regras de negócio
- [ ] Eventos de domínio para auditoria

**Exemplo**:
```typescript
// ✅ CORRETO - Value Object com validação
class Username {
  private constructor(private readonly value: string) {}

  static create(name: string): Username {
    const validated = UsernameSchema.parse(name);
    return new Username(validated);
  }

  toString(): string {
    return this.value;
  }
}

class User {
  private constructor(
    public readonly id: UserId,
    public readonly name: Username,
    public readonly email: Email
  ) {}

  static create(data: { name: string; email: string }): User {
    return new User(
      UserId.generate(),
      Username.create(data.name),  // Validação automática
      Email.create(data.email)     // Validação automática
    );
  }
}

// ❌ INCORRETO
class User {
  constructor(
    public id: string,    // String primitiva, sem validação
    public name: string,  // Aceita qualquer string
    public email: string  // Sem validação de formato
  ) {}
}
```

**NUNCA**:
- ❌ Expor setters públicos
- ❌ Usar tipos primitivos diretamente
- ❌ Permitir estado inválido
- ❌ Pular validação de domínio

---

### 💾 Data Layer

**OBRIGATÓRIO**:
- [ ] Prepared statements / parameterized queries
- [ ] ORM/Query Builder para prevenir SQL Injection
- [ ] Índices em campos de busca (email, username)
- [ ] Criptografia de dados sensíveis em repouso
- [ ] Backup automático e encrypted

**Exemplo**:
```typescript
// ✅ CORRETO - Parameterized query (quando usar SQL direto)
const user = await db.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);

// ❌ INCORRETO - String concatenation (SQL Injection)
const user = await db.query(
  `SELECT * FROM users WHERE email = '${email}'`
);
```

**NUNCA**:
- ❌ Concatenar strings em queries SQL
- ❌ Armazenar senhas sem hash
- ❌ Expor dados sensíveis em logs
- ❌ Retornar objetos do banco diretamente (usar DTOs)

---

### 📊 Logging & Monitoring

**OBRIGATÓRIO**:
- [ ] Logger estruturado (Winston, Pino)
- [ ] Masking de dados sensíveis
- [ ] Audit log de ações críticas
- [ ] Log rotation configurado
- [ ] Diferentes níveis por ambiente

**Exemplo**:
```typescript
// ✅ CORRETO
logger.info('User registered', {
  userId: user.id,  // OK
  ip: req.ip,       // OK
  timestamp: new Date().toISOString()
});

// ❌ INCORRETO
console.log('User:', user.email, user.password); // Expõe dados sensíveis
logger.info('Token:', token); // Nunca logar tokens/secrets
```

**Eventos que DEVEM ser logados**:
```typescript
// Segurança
- Login (success/failure)
- Logout
- Password change
- Unauthorized access attempts
- Rate limit exceeded
- Validation failures (repetidas)

// Auditoria
- User CRUD operations
- Permission changes
- Configuration changes
- Data exports
```

**NUNCA logar**:
- ❌ Senhas (plain ou hashed)
- ❌ Tokens JWT
- ❌ API keys / secrets
- ❌ Números de cartão de crédito
- ❌ PII completo (usar IDs ofuscados)

---

### 🔍 Error Handling

**OBRIGATÓRIO**:
- [ ] Mensagens de erro genéricas para o cliente
- [ ] Detalhes completos apenas em logs internos
- [ ] HTTP status codes apropriados
- [ ] Errors customizados por tipo

**Exemplo**:
```typescript
// ✅ CORRETO
try {
  const user = await useCase.execute(input);
  return res.status(201).json(user);
} catch (error) {
  logger.error('Error in use case', {
    error: error.message,
    stack: error.stack, // Apenas em logs
    userId: req.user?.id
  });

  // Cliente recebe mensagem genérica
  return res.status(500).json({
    error: 'Internal Server Error'
  });
}

// ❌ INCORRETO
catch (error) {
  res.status(500).json({
    error: error.message,  // Pode expor informações internas
    stack: error.stack     // NUNCA expor stack trace
  });
}
```

**Status Codes Corretos**:
```
200 OK - Sucesso
201 Created - Recurso criado
400 Bad Request - Validação falhou
401 Unauthorized - Não autenticado
403 Forbidden - Não autorizado
404 Not Found - Recurso não existe
409 Conflict - Conflito (e.g., email duplicado)
429 Too Many Requests - Rate limit excedido
500 Internal Server Error - Erro interno
```

---

### 🧪 Testing (TDD)

**OBRIGATÓRIO**:
- [ ] Testes unitários para TODA lógica de validação
- [ ] Testes de segurança explícitos
- [ ] Testes de casos de borda (edge cases)
- [ ] Testes de casos maliciosos (evil inputs)
- [ ] Cobertura mínima 80% (meta: 90%+)

**Exemplo - Test First**:
```typescript
// 1. RED - Escrever teste primeiro
describe('Email Value Object', () => {
  it('should reject invalid email format', () => {
    expect(() => Email.create('not-an-email')).toThrow();
  });

  it('should reject XSS attempt', () => {
    expect(() => Email.create('<script>alert("xss")</script>'))
      .toThrow('Invalid email format');
  });

  it('should normalize to lowercase', () => {
    const email = Email.create('Test@EXAMPLE.COM');
    expect(email.toString()).toBe('test@example.com');
  });
});

// 2. GREEN - Implementar código mínimo
class Email {
  private constructor(public readonly value: string) {}

  static create(email: string): Email {
    const validated = z.string().email().toLowerCase().trim().parse(email);
    return new Email(validated);
  }
}

// 3. REFACTOR - Melhorar código mantendo testes verdes
```

**Testes de Segurança Obrigatórios**:
```typescript
describe('Security Tests', () => {
  describe('XSS Protection', () => {
    it('should reject script tags in name');
    it('should reject HTML in inputs');
  });

  describe('SQL Injection Protection', () => {
    it('should escape SQL special characters');
    it('should use parameterized queries');
  });

  describe('Authentication', () => {
    it('should reject invalid JWT tokens');
    it('should reject expired tokens');
    it('should require authorization header');
  });

  describe('Rate Limiting', () => {
    it('should block after max requests exceeded');
  });
});
```

---

## 🚫 Proibições Absolutas

### NUNCA fazer:

1. **❌ Commitar secrets**
   ```bash
   # NUNCA commitar
   - .env
   - *.key, *.pem
   - credentials.json
   - Hardcoded passwords/tokens
   ```

2. **❌ Usar console.log em produção**
   ```typescript
   // ❌ PROIBIDO
   console.log('User data:', user);

   // ✅ USAR
   logger.info('User action', { userId: user.id });
   ```

3. **❌ Confiar em input do cliente**
   ```typescript
   // ❌ PROIBIDO
   const { isAdmin } = req.body;
   user.isAdmin = isAdmin; // Cliente pode se promover a admin!

   // ✅ USAR
   // isAdmin deve vir APENAS do banco de dados ou JWT verificado
   ```

4. **❌ Expor stack traces**
   ```typescript
   // ❌ PROIBIDO
   res.status(500).json({ error: error.stack });

   // ✅ USAR
   res.status(500).json({ error: 'Internal Server Error' });
   ```

5. **❌ Desabilitar segurança "temporariamente"**
   ```typescript
   // ❌ PROIBIDO
   // TODO: adicionar validação depois
   const user = new User(untrustedInput);

   // ✅ USAR
   const user = User.create(untrustedInput); // Valida imediatamente
   ```

---

## 📋 Code Review Checklist

### Security Review (Obrigatório para aprovar PR)

**Input Validation**:
- [ ] Todas as entradas são validadas com schema (Zod)?
- [ ] Value Objects são usados em vez de primitivos?
- [ ] Comprimentos máximos definidos para strings?
- [ ] Regex patterns seguros (sem ReDoS)?

**Authentication & Authorization**:
- [ ] Endpoints sensíveis têm auth middleware?
- [ ] Tokens JWT são verificados corretamente?
- [ ] Não há bypass de autenticação?

**Data Protection**:
- [ ] Senhas são hasheadas com bcrypt?
- [ ] Secrets vêm de variáveis de ambiente?
- [ ] Dados sensíveis não são logados?
- [ ] SQL injection previsto (parameterized queries)?

**Error Handling**:
- [ ] Erros não expõem detalhes internos?
- [ ] Stack traces apenas em logs, não no response?
- [ ] Status codes HTTP apropriados?

**Testing (TDD)**:
- [ ] Testes foram escritos ANTES do código?
- [ ] Testes de segurança incluídos?
- [ ] Cobertura >= 80%?
- [ ] Evil inputs testados?

**Domain (DDD)**:
- [ ] Lógica de negócio no domínio (não em handlers)?
- [ ] Value Objects protegem invariantes?
- [ ] Entidades não expõem setters públicos?

---

## 🎓 Treinamento e Onboarding

### Para novos desenvolvedores:

**Semana 1 - Fundamentos**:
1. Ler este documento completo
2. Ler [Security Audit Report](./security-audit-report.md)
3. Revisar [OWASP Top 10](https://owasp.org/www-project-top-ten/)
4. Estudar princípios de TDD e DDD

**Semana 2 - Hands-on**:
1. Pair programming com dev sênior
2. Implementar um Value Object com testes
3. Revisar PRs existentes focando em segurança
4. Completar kata de segurança

**Semana 3 - Autonomia**:
1. Criar feature completa seguindo pilares
2. Code review peer-to-peer
3. Apresentar aprendizados ao time

---

## 🔄 Processo de Desenvolvimento Seguro

### Fluxo Obrigatório:

```
1. Planning
   ↓
   • Threat modeling
   • Identificar dados sensíveis
   • Definir controles de acesso

2. Design
   ↓
   • Domain modeling (DDD)
   • Definir Value Objects
   • Planejar validações

3. Development (TDD)
   ↓
   • RED: Escrever teste (incluindo segurança)
   • GREEN: Implementar código mínimo
   • REFACTOR: Melhorar mantendo testes verdes

4. Code Review
   ↓
   • Security checklist completo
   • Verificar pilares (Security, TDD, DDD)
   • Pelo menos 1 aprovação

5. CI/CD
   ↓
   • Testes automatizados passam
   • npm audit sem vulnerabilidades críticas
   • SAST scan (futuro)

6. Deploy
   ↓
   • Deploy em staging primeiro
   • Security testing em staging
   • Deploy em produção com rollback plan

7. Monitoring
   ↓
   • Audit logs ativos
   • Alertas de segurança configurados
   • Incident response plan pronto
```

---

## 🚨 Incident Response

### Se vulnerabilidade for descoberta:

1. **Imediato (< 1 hora)**:
   - Avaliar severidade
   - Notificar tech lead
   - Isolar sistema se crítico

2. **Curto prazo (< 24 horas)**:
   - Criar hotfix
   - Testes de regressão
   - Deploy emergencial

3. **Médio prazo (< 1 semana)**:
   - Post-mortem
   - Documentar lições aprendidas
   - Atualizar guidelines se necessário
   - Treinar time

4. **Longo prazo**:
   - Revisar processos
   - Adicionar testes preventivos
   - Atualizar checklist de code review

---

## 📚 Recursos Adicionais

### Leitura Obrigatória
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [CWE Top 25](https://cwe.mitre.org/top25/)

### Ferramentas
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit)
- [Snyk](https://snyk.io/)
- [SonarQube](https://www.sonarqube.org/)
- [OWASP ZAP](https://www.zaproxy.org/)

### Comunidades
- OWASP Slack
- Node.js Security Working Group
- r/netsec

---

## ✅ Conclusão

Segurança não é um checklist único, é uma mentalidade contínua. Este documento deve ser:
- ✅ Revisado em todo code review
- ✅ Atualizado quando novas ameaças surgirem
- ✅ Usado em onboarding de novos devs
- ✅ Referência constante no dia-a-dia

**Lembre-se dos pilares**:
- 🔒 **Security-First**: Segurança em primeiro lugar, sempre
- ✅ **TDD**: Testes antes do código, cobertura obrigatória
- 🏗️ **DDD**: Domínio protege invariantes e regras de negócio

---

**Documento gerado em**: 2026-02-08
**Última atualização**: 2026-02-08
**Versão**: 1.0.0
**Mantenedor**: Tech Lead
