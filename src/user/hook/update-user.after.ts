import { DomainEvent } from "@/core/event";
import { UpdateUserUseCaseOutput } from "@/user/port/update-user-usecase";
import { UserUpdatedEvent } from "@/user/domain/event/user-updated.event";

export const updateUserAfterCallback = async (
  output: UpdateUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  const event = new UserUpdatedEvent(output.user.id.toString(), {
    id: output.user.id.toString(),
    name: output.user.name.toString(),
    email: output.user.email.toString(),
  });

  return [event];
};
