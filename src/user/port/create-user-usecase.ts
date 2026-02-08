import { User } from "@user/domain/user";

export interface CreateUserUseCaseInput {
  id: string;
  name: string;
  email: string;
}

export interface CreateUserUseCaseOutput {
  user: User;
}

export interface CreateUserUseCasePort {
  Execute(input: CreateUserUseCaseInput): Promise<CreateUserUseCaseOutput>;
}
