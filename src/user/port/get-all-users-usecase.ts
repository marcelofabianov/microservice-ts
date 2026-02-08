import { User } from "@user/domain/user";

export interface GetAllUsersUseCaseOutput {
  users: User[];
}

export interface GetAllUsersUseCasePort {
  Execute(): Promise<GetAllUsersUseCaseOutput>;
}
