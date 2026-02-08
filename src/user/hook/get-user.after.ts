import { DomainEvent } from "@/core/event";
import { GetUserUseCaseOutput } from "@/user/port/get-user-usecase";
import { UserFoundEvent } from "@/user/domain/event/user-found.event";

export const getUserAfterCallback = async (
  output: GetUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  if (!output.user) {
    return [];
  }

  const event = new UserFoundEvent(output.user.id.toString(), {
    id: output.user.id.toString(),
    name: output.user.name.toString(),
    email: output.user.email.toString(),
  });

  return [event];
};
