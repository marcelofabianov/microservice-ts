import { DomainEvent, EventBusPort, EventSubscriberPort } from "@/core/event";

export class InMemoryEventBus implements EventBusPort {
  private subscribers: EventSubscriberPort[] = [];

  subscribe(subscriber: EventSubscriberPort): void {
    this.subscribers.push(subscriber);
    console.log(`[InMemoryEventBus] Subscriber registered for events: ${subscriber.subscribedTo().join(', ')}`);
  }

  async publish(event: DomainEvent): Promise<void> {
    console.log(`[InMemoryEventBus] Publishing event: ${event.eventName}`);

    const interestedSubscribers = this.subscribers.filter(subscriber =>
      subscriber.subscribedTo().includes(event.eventName)
    );

    console.log(`[InMemoryEventBus] Found ${interestedSubscribers.length} subscriber(s) for ${event.eventName}`);

    for (const subscriber of interestedSubscribers) {
      try {
        await subscriber.handle(event);
      } catch (error) {
        console.error(`[InMemoryEventBus] Error in subscriber for ${event.eventName}:`, error);
      }
    }
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
