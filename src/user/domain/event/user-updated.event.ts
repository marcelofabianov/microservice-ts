import { BaseDomainEvent } from "@/core/event/event";

export interface UserUpdatedEventPayload {
  id: string;
  name: string;
  email: string;
}

export class UserUpdatedEvent extends BaseDomainEvent {
  public static readonly EVENT_NAME = "user.updated";

  constructor(
    aggregateId: string,
    public readonly payload: UserUpdatedEventPayload,
  ) {
    super(UserUpdatedEvent.EVENT_NAME, aggregateId);
  }
}
