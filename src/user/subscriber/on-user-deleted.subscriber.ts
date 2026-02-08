import { EventSubscriberPort } from "@/core/event";
import { UserDeletedEvent } from "@/user/domain/event/user-deleted.event";

export class OnUserDeletedSubscriber implements EventSubscriberPort<UserDeletedEvent> {
  subscribedTo(): string[] {
    return [UserDeletedEvent.EVENT_NAME];
  }

  async handle(event: UserDeletedEvent): Promise<void> {
    console.log(`[OnUserDeletedSubscriber] User deleted`);
    console.log(`[OnUserDeletedSubscriber] User ID: ${event.payload.id}`);
    console.log(`[OnUserDeletedSubscriber] Event occurred at: ${event.occurredOn.toISOString()}`);

    // Aqui você pode implementar ações como:
    // - Remover dados relacionados
    // - Arquivar informações
    // - Notificar sistemas de compliance
    // - Limpar cache
  }
}
