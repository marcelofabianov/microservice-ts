import { DomainEvent } from "@/core/event";
import { GetUserUseCaseOutput } from "@/user/port/get-user-usecase";
import { UserFoundEvent } from "@/user/domain/event/user-found.event";

export const getUserAfterCallback = async (
  output: GetUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  if (!output.user) {
    return [];
  }

  const event = new UserFoundEvent(output.user.id, {
    id: output.user.id,
    name: output.user.name,
    email: output.user.email,
  });

  return [event];
};
