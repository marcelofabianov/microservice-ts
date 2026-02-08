import { EventSubscriberPort } from "@/core/event";
import { UserRegisteredEvent } from "@/user/domain/event/user-registered.event";

export class SendWelcomeEmailSubscriber implements EventSubscriberPort<UserRegisteredEvent> {
  subscribedTo(): string[] {
    return [UserRegisteredEvent.EVENT_NAME];
  }

  async handle(event: UserRegisteredEvent): Promise<void> {
    console.log(`[SendWelcomeEmailSubscriber] Sending welcome email to: ${event.payload.email}`);
    console.log(`[SendWelcomeEmailSubscriber] User name: ${event.payload.name}`);
    console.log(`[SendWelcomeEmailSubscriber] Event occurred at: ${event.occurredOn}`);

    // Aqui você implementaria a lógica de envio de email
    // await this.emailService.send({
    //   to: event.payload.email,
    //   subject: 'Welcome!',
    //   body: `Hello ${event.payload.name}, welcome to our platform!`
    // });
  }
}
