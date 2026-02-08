import { EventSubscriberPort } from "@/core/event";
import { UserFoundEvent } from "@/user/domain/event/user-found.event";

export class OnUserFoundSubscriber implements EventSubscriberPort<UserFoundEvent> {
  subscribedTo(): string[] {
    return [UserFoundEvent.EVENT_NAME];
  }

  async handle(event: UserFoundEvent): Promise<void> {
    console.log(`[OnUserFoundSubscriber] User found: ${event.payload.email}`);
    console.log(`[OnUserFoundSubscriber] User ID: ${event.payload.id}`);
    console.log(`[OnUserFoundSubscriber] Event occurred at: ${event.occurredOn.toISOString()}`);

    // Aqui você pode implementar ações como:
    // - Registrar analytics de acesso
    // - Atualizar last_accessed timestamp
    // - Incrementar contador de visualizações
  }
}
