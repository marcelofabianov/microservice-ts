import { randomUUID } from 'crypto';
import { z } from 'zod';

const UserIdSchema = z.string().uuid('Invalid user ID format');

export class UserId {
  private constructor(private readonly value: string) {}

  static create(id: string): UserId {
    const validated = UserIdSchema.parse(id);
    return new UserId(validated);
  }

  static generate(): UserId {
    // Security-First: Use crypto.randomUUID() instead of Math.random()
    // This generates a cryptographically secure UUID v4
    const secureId = randomUUID();
    return new UserId(secureId);
  }

  equals(other: UserId): boolean {
    return this.value.toLowerCase() === other.value.toLowerCase();
  }

  toString(): string {
    return this.value;
  }

  toJSON(): string {
    return this.value;
  }
}
