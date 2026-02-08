import { DomainEvent } from "../event";

export interface EventSubscriberPort<T extends DomainEvent = DomainEvent> {
  subscribedTo(): string[];
  handle(event: T): Promise<void>;
}
