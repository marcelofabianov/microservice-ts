import { EventSubscriberPort } from "@/core/event";
import { UserCreatedEvent } from "@/user/domain/event/user-created.event";

export class OnUserCreatedSubscriber implements EventSubscriberPort<UserCreatedEvent> {
  subscribedTo(): string[] {
    return [UserCreatedEvent.EVENT_NAME];
  }

  async handle(event: UserCreatedEvent): Promise<void> {
    console.log(`[OnUserCreatedSubscriber] User created: ${event.payload.email}`);
    console.log(`[OnUserCreatedSubscriber] User ID: ${event.payload.id}`);
    console.log(`[OnUserCreatedSubscriber] User name: ${event.payload.name}`);
    console.log(`[OnUserCreatedSubscriber] Event occurred at: ${event.occurredOn.toISOString()}`);

    // Aqui você pode implementar ações como:
    // - Enviar email de boas-vindas
    // - Criar registro de auditoria
    // - Notificar outros sistemas
  }
}
