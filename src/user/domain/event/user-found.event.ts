import { BaseDomainEvent } from "@/core/event/event";

export interface UserFoundEventPayload {
  id: string;
  name: string;
  email: string;
}

export class UserFoundEvent extends BaseDomainEvent {
  public static readonly EVENT_NAME = "user.found";

  constructor(
    aggregateId: string,
    public readonly payload: UserFoundEventPayload,
  ) {
    super(UserFoundEvent.EVENT_NAME, aggregateId);
  }
}
