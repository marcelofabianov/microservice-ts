import { UserRepositoryPort } from "@/user/port/repository";
import { GetUserUseCaseInput, GetUserUseCaseOutput, GetUserUseCasePort } from "@/user/port/get-user-usecase";

export class GetUserUseCase implements GetUserUseCasePort {
  constructor(private readonly repo: UserRepositoryPort) { }

  async Execute(input: GetUserUseCaseInput): Promise<GetUserUseCaseOutput> {
    const user = await this.repo.findById(input.id);
    return { user };
  }
}
