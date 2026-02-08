import { UserRegisteredEvent } from "@/user/domain/event/user-registered.event";

export interface UserEventPublisherPort {
  publishUserRegistered(event: UserRegisteredEvent): Promise<void>;
}
