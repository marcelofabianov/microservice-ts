import { BaseDomainEvent } from "@/core/event/event";

export interface UserDeletedEventPayload {
  id: string;
  email: string;
}

export class UserDeletedEvent extends BaseDomainEvent {
  public static readonly EVENT_NAME = "user.deleted";

  constructor(
    aggregateId: string,
    public readonly payload: UserDeletedEventPayload,
  ) {
    super(UserDeletedEvent.EVENT_NAME, aggregateId);
  }
}
