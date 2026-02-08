import { UserId } from './user-id';

describe('UserId Value Object', () => {
  describe('Security-First: ID Generation', () => {
    it('should generate cryptographically secure UUID', () => {
      const userId = UserId.generate();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      expect(userId.toString()).toMatch(uuidRegex);
    });

    it('should generate unique IDs', () => {
      const id1 = UserId.generate();
      const id2 = UserId.generate();
      expect(id1.toString()).not.toBe(id2.toString());
    });

    it('should generate UUID v4 (random)', () => {
      const userId = UserId.generate();
      const parts = userId.toString().split('-');
      // Check version field (should start with 4)
      expect(parts[2]).toBeDefined();
      expect(parts[2]![0]).toBe('4');
    });

    it('should reject invalid UUID format', () => {
      expect(() => UserId.create('not-a-uuid')).toThrow();
    });

    it('should reject empty string', () => {
      expect(() => UserId.create('')).toThrow();
    });

    it('should reject UUID with invalid version', () => {
      expect(() => UserId.create('12345678-1234-1234-1234-123456789abc')).toThrow();
    });

    it('should reject SQL injection attempt', () => {
      expect(() => UserId.create("'; DROP TABLE users; --")).toThrow();
    });

    it('should reject XSS attempt', () => {
      expect(() => UserId.create('<script>alert("xss")</script>')).toThrow();
    });
  });

  describe('DDD: Value Object Behavior', () => {
    it('should create from valid UUID string', () => {
      const validUuid = '550e8400-e29b-41d4-a716-446655440000';
      const userId = UserId.create(validUuid);
      expect(userId.toString()).toBe(validUuid);
    });

    it('should compare IDs by value', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const id1 = UserId.create(uuid);
      const id2 = UserId.create(uuid);
      expect(id1.equals(id2)).toBe(true);
    });

    it('should return false for different IDs', () => {
      const id1 = UserId.generate();
      const id2 = UserId.generate();
      expect(id1.equals(id2)).toBe(false);
    });

    it('should handle uppercase and lowercase UUID', () => {
      const lowercaseUuid = '550e8400-e29b-41d4-a716-446655440000';
      const uppercaseUuid = '550E8400-E29B-41D4-A716-446655440000';
      const id1 = UserId.create(lowercaseUuid);
      const id2 = UserId.create(uppercaseUuid);
      expect(id1.toString().toLowerCase()).toBe(id2.toString().toLowerCase());
    });
  });
});
