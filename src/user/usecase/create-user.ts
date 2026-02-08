import { User } from "@user/domain/user";
import { UserRepositoryPort } from "@/user/port/repository";
import { CreateUserUseCaseInput, CreateUserUseCaseOutput, CreateUserUseCasePort } from "@/user/port/create-user-usecase";

export class CreateUserUseCase implements CreateUserUseCasePort {
  constructor(private readonly repo: UserRepositoryPort) {}

  async Execute(input: CreateUserUseCaseInput): Promise<CreateUserUseCaseOutput> {
    const user = User.create({
      id: input.id,
      name: input.name,
      email: input.email
    });
    await this.repo.registerUser(user);
    return { user };
  }
}
