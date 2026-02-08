import { BaseDomainEvent } from "@/core/event/event";

export interface UserCreatedEventPayload {
  id: string;
  name: string;
  email: string;
}

export class UserCreatedEvent extends BaseDomainEvent {
  public static readonly EVENT_NAME = "user.created";

  constructor(
    aggregateId: string,
    public readonly payload: UserCreatedEventPayload,
  ) {
    super(UserCreatedEvent.EVENT_NAME, aggregateId);
  }
}
