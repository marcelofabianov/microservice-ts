import { User } from "@user/domain/user";

export interface UpdateUserUseCaseInput {
  id: string;
  name: string;
  email: string;
}

export interface UpdateUserUseCaseOutput {
  user: User;
}

export interface UpdateUserUseCasePort {
  Execute(input: UpdateUserUseCaseInput): Promise<UpdateUserUseCaseOutput>;
}
