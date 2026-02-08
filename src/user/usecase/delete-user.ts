import { UserRepositoryPort } from "@/user/port/repository";
import { DeleteUserUseCaseInput, DeleteUserUseCaseOutput, DeleteUserUseCasePort } from "@/user/port/delete-user-usecase";

export class DeleteUserUseCase implements DeleteUserUseCasePort {
  constructor(private readonly repo: UserRepositoryPort) { }

  async Execute(input: DeleteUserUseCaseInput): Promise<DeleteUserUseCaseOutput> {
    await this.repo.delete(input.id);
    return { deleted: true, id: input.id };
  }
}
