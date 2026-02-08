import { User } from "@user/domain/user";

export interface RegisterUserUseCaseInput {
  name: string;
  email: string;
}

export interface RegisterUserUseCaseOutput {
  user: User;
}

export interface RegisterUserUseCasePort {
  Execute(input: RegisterUserUseCaseInput): Promise<RegisterUserUseCaseOutput>;
}
