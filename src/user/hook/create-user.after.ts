import { DomainEvent } from "@/core/event";
import { CreateUserUseCaseOutput } from "@/user/port/create-user-usecase";
import { UserCreatedEvent } from "@/user/domain/event/user-created.event";

export const createUserAfterCallback = async (
  output: CreateUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  const event = new UserCreatedEvent(output.user.id.toString(), {
    id: output.user.id.toString(),
    name: output.user.name.toString(),
    email: output.user.email.toString(),
  });

  return [event];
};
