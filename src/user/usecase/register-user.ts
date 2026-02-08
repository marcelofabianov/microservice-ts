import { User } from "@user/domain/user";
import { RegisterUserRepositoryPort } from "@/user/port/repository";
import { RegisterUserUseCaseInput, RegisterUserUseCaseOutput, RegisterUserUseCasePort } from "@/user/port/usecase";

export class RegisterUserUseCase implements RegisterUserUseCasePort {
  constructor(private readonly repo: RegisterUserRepositoryPort) {}

  async Execute(input: RegisterUserUseCaseInput): Promise<RegisterUserUseCaseOutput> {
    const user = User.create({
      name: input.name,
      email: input.email
    });
    await this.repo.registerUser(user);
    return { user };
  }
}
