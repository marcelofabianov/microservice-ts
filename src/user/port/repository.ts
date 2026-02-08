import { User } from "@user/domain/user";

export interface RegisterUserRepositoryPort {
  registerUser(user: User): Promise<void>;
}

export interface UserRepositoryPort extends RegisterUserRepositoryPort {
  findById(id: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  update(user: User): Promise<void>;
  delete(id: string): Promise<void>;
}
