import { Email } from './email';

describe('Email Value Object', () => {
  describe('Security-First: Validation', () => {
    it('should create valid email', () => {
      const email = Email.create('test@example.com');
      expect(email.toString()).toBe('test@example.com');
    });

    it('should reject invalid email format', () => {
      expect(() => Email.create('not-an-email')).toThrow();
    });

    it('should reject empty email', () => {
      expect(() => Email.create('')).toThrow();
    });

    it('should reject email without @', () => {
      expect(() => Email.create('testexample.com')).toThrow();
    });

    it('should reject email without domain', () => {
      expect(() => Email.create('test@')).toThrow();
    });

    it('should reject email that is too long', () => {
      const longEmail = 'a'.repeat(250) + '@example.com';
      expect(() => Email.create(longEmail)).toThrow();
    });

    it('should reject XSS attempt in email', () => {
      expect(() => Email.create('<script>alert("xss")</script>@example.com')).toThrow();
    });

    it('should reject SQL injection attempt', () => {
      expect(() => Email.create("'; DROP TABLE users; --@example.com")).toThrow();
    });
  });

  describe('DDD: Value Object Behavior', () => {
    it('should normalize email to lowercase', () => {
      const email = Email.create('Test@EXAMPLE.COM');
      expect(email.toString()).toBe('test@example.com');
    });

    it('should trim whitespace', () => {
      const email = Email.create('  test@example.com  ');
      expect(email.toString()).toBe('test@example.com');
    });

    it('should compare emails by value (not reference)', () => {
      const email1 = Email.create('test@example.com');
      const email2 = Email.create('test@example.com');
      expect(email1.equals(email2)).toBe(true);
    });

    it('should return false for different emails', () => {
      const email1 = Email.create('test1@example.com');
      const email2 = Email.create('test2@example.com');
      expect(email1.equals(email2)).toBe(false);
    });
  });
});
