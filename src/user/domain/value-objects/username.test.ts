import { Username } from './username';

describe('Username Value Object', () => {
  describe('Security-First: Validation', () => {
    it('should create valid username', () => {
      const username = Username.create('John Doe');
      expect(username.toString()).toBe('John Doe');
    });

    it('should reject username that is too short', () => {
      expect(() => Username.create('J')).toThrow();
    });

    it('should reject username that is too long', () => {
      const longName = 'a'.repeat(101);
      expect(() => Username.create(longName)).toThrow();
    });

    it('should reject empty username', () => {
      expect(() => Username.create('')).toThrow();
    });

    it('should reject XSS attempt with script tags', () => {
      expect(() => Username.create('<script>alert("xss")</script>')).toThrow();
    });

    it('should reject HTML tags', () => {
      expect(() => Username.create('<div>Hello</div>')).toThrow();
    });

    it('should reject special characters like @', () => {
      expect(() => Username.create('John@Doe')).toThrow();
    });

    it('should reject numbers', () => {
      expect(() => Username.create('John123')).toThrow();
    });

    it('should reject SQL injection attempt', () => {
      expect(() => Username.create("'; DROP TABLE users; --")).toThrow();
    });
  });

  describe('DDD: Value Object Behavior', () => {
    it('should allow valid name with spaces', () => {
      const username = Username.create('John Doe');
      expect(username.toString()).toBe('John Doe');
    });

    it('should allow hyphens in name', () => {
      const username = Username.create('Mary-Jane');
      expect(username.toString()).toBe('Mary-Jane');
    });

    it('should allow apostrophes in name', () => {
      const username = Username.create("O'Brien");
      expect(username.toString()).toBe("O'Brien");
    });

    it('should allow accented characters', () => {
      const username = Username.create('José María');
      expect(username.toString()).toBe('José María');
    });

    it('should trim whitespace', () => {
      const username = Username.create('  John Doe  ');
      expect(username.toString()).toBe('John Doe');
    });

    it('should compare usernames by value', () => {
      const username1 = Username.create('John Doe');
      const username2 = Username.create('John Doe');
      expect(username1.equals(username2)).toBe(true);
    });

    it('should return false for different usernames', () => {
      const username1 = Username.create('John Doe');
      const username2 = Username.create('Jane Doe');
      expect(username1.equals(username2)).toBe(false);
    });
  });
});
