import { UserId, Username, Email } from './value-objects';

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
    // DDD: Factory method com validação automática via Value Objects
    // Security-First: Toda validação acontece nos Value Objects
    return new User(
      data.id ? UserId.create(data.id) : UserId.generate(),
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
