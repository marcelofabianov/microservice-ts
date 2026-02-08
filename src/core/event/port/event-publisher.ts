import { DomainEvent } from "../event";

export interface EventPublisherPort {
  publish(event: DomainEvent): Promise<void>;
  publishMany(events: DomainEvent[]): Promise<void>;
}
