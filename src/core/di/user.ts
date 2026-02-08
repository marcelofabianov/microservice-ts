import { InMemoryUserRepository } from "@user/storage/in-memory-user-repository";
import { RegisterUserUseCase } from "@/user/usecase/register-user";
import { CreateUserUseCase } from "@/user/usecase/create-user";
import { GetUserUseCase } from "@/user/usecase/get-user";
import { GetAllUsersUseCase } from "@/user/usecase/get-all-users";
import { UpdateUserUseCase } from "@/user/usecase/update-user";
import { DeleteUserUseCase } from "@/user/usecase/delete-user";
import { HttpRegisterUserHandler } from "@/user/handler/http-register-user";
import { InMemoryEventBus } from "@/core/event/adapter/in-memory-event-bus";
import { OnUserCreatedSubscriber } from "@/user/subscriber/on-user-created.subscriber";
import { OnUserUpdatedSubscriber } from "@/user/subscriber/on-user-updated.subscriber";
import { OnUserDeletedSubscriber } from "@/user/subscriber/on-user-deleted.subscriber";
import { OnUserFoundSubscriber } from "@/user/subscriber/on-user-found.subscriber";
import { SendWelcomeEmailSubscriber } from "@/user/subscriber/send-welcome-email.subscriber";
import { LogUserActivitySubscriber } from "@/user/subscriber/log-user-activity.subscriber";

export class UserModule {
  static resolve() {
    // Shared dependencies
    const userRepository = new InMemoryUserRepository();
    const eventBus = new InMemoryEventBus();

    // Register subscribers
    eventBus.subscribe(new OnUserCreatedSubscriber());
    eventBus.subscribe(new OnUserUpdatedSubscriber());
    eventBus.subscribe(new OnUserDeletedSubscriber());
    eventBus.subscribe(new OnUserFoundSubscriber());
    eventBus.subscribe(new SendWelcomeEmailSubscriber());
    eventBus.subscribe(new LogUserActivitySubscriber());

    // Use Cases
    const registerUserUseCase = new RegisterUserUseCase(userRepository);
    const createUserUseCase = new CreateUserUseCase(userRepository);
    const getUserUseCase = new GetUserUseCase(userRepository);
    const getAllUsersUseCase = new GetAllUsersUseCase(userRepository);
    const updateUserUseCase = new UpdateUserUseCase(userRepository);
    const deleteUserUseCase = new DeleteUserUseCase(userRepository);

    // Handlers (opcional)
    const httpRegisterUserHandler = new HttpRegisterUserHandler(
      registerUserUseCase,
      eventBus
    );

    return {
      eventBus,
      userRepository,
      // Use Cases
      registerUserUseCase,
      createUserUseCase,
      getUserUseCase,
      getAllUsersUseCase,
      updateUserUseCase,
      deleteUserUseCase,
      // Handlers
      httpRegisterUserHandler,
    };
  }
}
