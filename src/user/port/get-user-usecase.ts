import { User } from "@user/domain/user";

export interface GetUserUseCaseInput {
  id: string;
}

export interface GetUserUseCaseOutput {
  user: User | null;
}

export interface GetUserUseCasePort {
  Execute(input: GetUserUseCaseInput): Promise<GetUserUseCaseOutput>;
}
