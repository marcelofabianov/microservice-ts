import { DomainEvent } from "../event";
import { EventSubscriberPort } from "./event-subscriber";

export interface EventBusPort {
  publish(event: DomainEvent): Promise<void>;
  publishMany(events: DomainEvent[]): Promise<void>;
  subscribe(subscriber: EventSubscriberPort): void;
}
