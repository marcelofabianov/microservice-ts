import { User } from './user';

describe('User Entity (DDD + Security-First)', () => {
  describe('Factory Method (DDD)', () => {
    it('should create user with valid data', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'john@example.com'
      });

      expect(user.id).toBeDefined();
      expect(user.name.toString()).toBe('John Doe');
      expect(user.email.toString()).toBe('john@example.com');
    });

    it('should generate UUID if no ID provided', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'john@example.com'
      });

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      expect(user.id.toString()).toMatch(uuidRegex);
    });

    it('should use provided ID if valid', () => {
      const validId = '550e8400-e29b-41d4-a716-446655440000';
      const user = User.create({
        id: validId,
        name: 'John Doe',
        email: 'john@example.com'
      });

      expect(user.id.toString()).toBe(validId);
    });
  });

  describe('Security-First: Validation via Value Objects', () => {
    it('should reject invalid email', () => {
      expect(() => {
        User.create({
          name: 'John Doe',
          email: 'not-an-email'
        });
      }).toThrow();
    });

    it('should reject XSS in name', () => {
      expect(() => {
        User.create({
          name: '<script>alert("xss")</script>',
          email: 'john@example.com'
        });
      }).toThrow();
    });

    it('should reject invalid ID format', () => {
      expect(() => {
        User.create({
          id: 'invalid-id',
          name: 'John Doe',
          email: 'john@example.com'
        });
      }).toThrow();
    });

    it('should normalize email to lowercase', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'John@EXAMPLE.COM'
      });

      expect(user.email.toString()).toBe('john@example.com');
    });

    it('should trim whitespace from inputs', () => {
      const user = User.create({
        name: '  John Doe  ',
        email: '  john@example.com  '
      });

      expect(user.name.toString()).toBe('John Doe');
      expect(user.email.toString()).toBe('john@example.com');
    });
  });

  describe('toJSON (Serialization)', () => {
    it('should serialize to plain object', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'john@example.com'
      });

      const json = user.toJSON();

      expect(json).toEqual({
        id: expect.any(String),
        name: 'John Doe',
        email: 'john@example.com'
      });
    });

    it('should serialize with all string values', () => {
      const user = User.create({
        name: 'John Doe',
        email: 'john@example.com'
      });

      const json = user.toJSON();

      expect(typeof json.id).toBe('string');
      expect(typeof json.name).toBe('string');
      expect(typeof json.email).toBe('string');
    });
  });
});
