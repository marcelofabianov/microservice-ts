import { DomainEvent } from "@/core/event";
import { CreateUserUseCaseOutput } from "@/user/port/create-user-usecase";
import { UserCreatedEvent } from "@/user/domain/event/user-created.event";

export const createUserAfterCallback = async (
  output: CreateUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  const event = new UserCreatedEvent(output.user.id, {
    id: output.user.id,
    name: output.user.name,
    email: output.user.email,
  });

  return [event];
};
