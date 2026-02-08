import { DomainEvent, EventPublisherPort } from "@/core/event";

export class InMemoryEventPublisher implements EventPublisherPort {
  async publish(event: DomainEvent): Promise<void> {
    console.log(`[InMemoryEventPublisher] Publishing event: ${event.eventName}`);
    console.log(`[InMemoryEventPublisher] Aggregate ID: ${event.aggregateId}`);
    console.log(`[InMemoryEventPublisher] Occurred at: ${event.occurredOn.toISOString()}`);
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
