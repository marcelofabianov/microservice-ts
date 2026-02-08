import { DomainEvent } from "@/core/event";
import { DeleteUserUseCaseOutput } from "@/user/port/delete-user-usecase";
import { UserDeletedEvent } from "@/user/domain/event/user-deleted.event";

export const deleteUserAfterCallback = async (
  output: DeleteUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  const event = new UserDeletedEvent(output.id, {
    id: output.id,
    email: "", // Email não está disponível no output, mas você pode buscar antes se necessário
  });

  return [event];
};
