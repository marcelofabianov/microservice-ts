import { User } from "@user/domain/user";
import { UserRepositoryPort } from "@/user/port/repository";
import { UpdateUserUseCaseInput, UpdateUserUseCaseOutput, UpdateUserUseCasePort } from "@/user/port/update-user-usecase";

export class UpdateUserUseCase implements UpdateUserUseCasePort {
  constructor(private readonly repo: UserRepositoryPort) {}

  async Execute(input: UpdateUserUseCaseInput): Promise<UpdateUserUseCaseOutput> {
    const user = User.create({
      id: input.id,
      name: input.name,
      email: input.email
    });
    await this.repo.update(user);
    return { user };
  }
}
