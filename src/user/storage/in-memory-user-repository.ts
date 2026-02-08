import { User } from "@user/domain/user";
import { UserRepositoryPort } from "@/user/port/repository";

export class InMemoryUserRepository implements UserRepositoryPort {
  private readonly users: Map<string, User> = new Map();

  async registerUser(user: User): Promise<void> {
    this.users.set(user.id, user);
    console.log(`User ${user.name} registered successfully.`);
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async update(user: User): Promise<void> {
    if (!this.users.has(user.id)) {
      throw new Error(`User with id ${user.id} not found`);
    }
    this.users.set(user.id, user);
    console.log(`User ${user.name} updated successfully.`);
  }

  async delete(id: string): Promise<void> {
    if (!this.users.has(id)) {
      throw new Error(`User with id ${id} not found`);
    }
    this.users.delete(id);
    console.log(`User with id ${id} deleted successfully.`);
  }
}
