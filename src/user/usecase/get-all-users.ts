import { UserRepositoryPort } from "@/user/port/repository";
import { GetAllUsersUseCaseOutput, GetAllUsersUseCasePort } from "@/user/port/get-all-users-usecase";

export class GetAllUsersUseCase implements GetAllUsersUseCasePort {
  constructor(private readonly repo: UserRepositoryPort) { }

  async Execute(): Promise<GetAllUsersUseCaseOutput> {
    const users = await this.repo.findAll();
    return { users };
  }
}
