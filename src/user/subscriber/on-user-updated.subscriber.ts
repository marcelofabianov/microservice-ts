import { EventSubscriberPort } from "@/core/event";
import { UserUpdatedEvent } from "@/user/domain/event/user-updated.event";

export class OnUserUpdatedSubscriber implements EventSubscriberPort<UserUpdatedEvent> {
  subscribedTo(): string[] {
    return [UserUpdatedEvent.EVENT_NAME];
  }

  async handle(event: UserUpdatedEvent): Promise<void> {
    console.log(`[OnUserUpdatedSubscriber] User updated: ${event.payload.email}`);
    console.log(`[OnUserUpdatedSubscriber] User ID: ${event.payload.id}`);
    console.log(`[OnUserUpdatedSubscriber] New name: ${event.payload.name}`);
    console.log(`[OnUserUpdatedSubscriber] Event occurred at: ${event.occurredOn.toISOString()}`);

    // Aqui você pode implementar ações como:
    // - Invalidar cache
    // - Sincronizar com sistemas externos
    // - Registrar histórico de mudanças
  }
}
