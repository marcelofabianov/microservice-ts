import { DomainEvent } from "@/core/event";
import { UpdateUserUseCaseOutput } from "@/user/port/update-user-usecase";
import { UserUpdatedEvent } from "@/user/domain/event/user-updated.event";

export const updateUserAfterCallback = async (
  output: UpdateUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  const event = new UserUpdatedEvent(output.user.id, {
    id: output.user.id,
    name: output.user.name,
    email: output.user.email,
  });

  return [event];
};
