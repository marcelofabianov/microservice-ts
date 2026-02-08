import { DomainEvent } from "@/core/event";
import { RegisterUserUseCaseOutput } from "@/user/port/usecase";
import { UserRegisteredEvent } from "@/user/domain/event/user-registered.event";

export const registerUserAfterCallback = async (
  output: RegisterUserUseCaseOutput,
): Promise<DomainEvent[]> => {
  const event = new UserRegisteredEvent(output.user.email.toString(), {
    name: output.user.name.toString(),
    email: output.user.email.toString(),
  });

  return [event];
};
