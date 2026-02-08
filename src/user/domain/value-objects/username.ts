import { z } from 'zod';

const UsernameSchema = z.string()
  .min(2, 'Name is too short')
  .max(100, 'Name is too long')
  .trim()
  .refine(
    (name) => {
      // Security-First: Only allow letters, spaces, hyphens, apostrophes, and accented characters
      // Reject numbers, special chars, HTML tags, scripts, SQL injection attempts
      const validPattern = /^[a-zA-ZÀ-ÿ\s'-]+$/;
      return validPattern.test(name);
    },
    { message: 'Name contains invalid characters. Only letters, spaces, hyphens, and apostrophes are allowed.' }
  );

export class Username {
  private constructor(private readonly value: string) {}

  static create(name: string): Username {
    const validated = UsernameSchema.parse(name);
    return new Username(validated);
  }

  equals(other: Username): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }

  toJSON(): string {
    return this.value;
  }
}
