import { BaseDomainEvent } from "@/core/event/event";

export interface UserRegisteredEventPayload {
  name: string;
  email: string;
}

export class UserRegisteredEvent extends BaseDomainEvent {
  public static readonly EVENT_NAME = "user.registered";

  constructor(
    aggregateId: string,
    public readonly payload: UserRegisteredEventPayload,
  ) {
    super(UserRegisteredEvent.EVENT_NAME, aggregateId);
  }
}
