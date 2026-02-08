import { EventSubscriberPort } from "@/core/event";
import { UserRegisteredEvent } from "@/user/domain/event/user-registered.event";

export class LogUserActivitySubscriber implements EventSubscriberPort<UserRegisteredEvent> {
  subscribedTo(): string[] {
    return [UserRegisteredEvent.EVENT_NAME];
  }

  async handle(event: UserRegisteredEvent): Promise<void> {
    console.log(`[LogUserActivitySubscriber] New user registered`);
    console.log(`[LogUserActivitySubscriber] Aggregate ID: ${event.aggregateId}`);
    console.log(`[LogUserActivitySubscriber] Email: ${event.payload.email}`);
    console.log(`[LogUserActivitySubscriber] Timestamp: ${event.occurredOn.toISOString()}`);

    // Aqui você implementaria a lógica de log/audit
    // await this.auditService.log({
    //   action: 'USER_REGISTERED',
    //   userId: event.aggregateId,
    //   timestamp: event.occurredOn,
    //   metadata: event.payload
    // });
  }
}
