import { z } from 'zod';

const EmailSchema = z.string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .email('Invalid email format')
  .max(255, 'Email is too long')
  .refine(
    (email) => {
      // Security: Reject emails with suspicious characters
      const suspiciousChars = /<|>|script|DROP|TABLE|SELECT|INSERT|DELETE|UPDATE|;|--|\/\*/;
      return !suspiciousChars.test(email);
    },
    { message: 'Email contains invalid characters' }
  );

export class Email {
  private constructor(private readonly value: string) {}

  static create(email: string): Email {
    const validated = EmailSchema.parse(email);
    return new Email(validated);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }

  toJSON(): string {
    return this.value;
  }
}
