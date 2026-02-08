import { Request, Response } from "express";
import { RegisterUserUseCasePort } from "@/user/port/usecase";
import { EventPublisherPort } from "@/core/event";
import { UseCaseRunner } from "@/core/usecase/usecase-runner";
import { registerUserAfterCallback } from "@/user/hook/register-user.after";

export class HttpRegisterUserHandler {
  constructor(
    private readonly useCase: RegisterUserUseCasePort,
    private readonly eventPublisher: EventPublisherPort,
  ) { }

  async handle(req: Request, res: Response): Promise<void> {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        res.status(400).json({ error: "Name and email are required" });
        return;
      }

      const runner = new UseCaseRunner(this.useCase, this.eventPublisher)
        .addAfter(registerUserAfterCallback);

      const output = await runner.execute({ name, email });

      res.status(201).json(output.user);
    } catch (error) {
      console.error("Error in HttpRegisterUserHandler:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
}
