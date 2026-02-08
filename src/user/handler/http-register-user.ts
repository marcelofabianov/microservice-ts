import { Request, Response } from "express";
import { ZodError } from "zod";
import { RegisterUserUseCasePort } from "@/user/port/usecase";
import { EventPublisherPort } from "@/core/event";
import { UseCaseRunner } from "@/core/usecase/usecase-runner";
import { registerUserAfterCallback } from "@/user/hook/register-user.after";
import { logger } from "@/core/logger";

export class HttpRegisterUserHandler {
  constructor(
    private readonly useCase: RegisterUserUseCasePort,
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async handle(req: Request, res: Response): Promise<void> {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        logger.warn('Validation failed: missing required fields', {
          ip: req.ip,
          path: req.path
        });
        res.status(400).json({ error: "Name and email are required" });
        return;
      }

      const runner = new UseCaseRunner(this.useCase, this.eventPublisher)
        .addAfter(registerUserAfterCallback);

      const output = await runner.execute({ name, email });

      logger.info('User registered successfully', {
        userId: output.user.id.toString(),
        ip: req.ip
      });

      res.status(201).json(output.user.toJSON());
    } catch (error) {
      if (error instanceof ZodError) {
        logger.warn('Validation failed', {
          errors: error.issues,
          ip: req.ip
        });
        res.status(400).json({
          error: 'Validation failed',
          details: error.issues
        });
        return;
      }

      logger.error('Error in HttpRegisterUserHandler', {
        error: error instanceof Error ? error.message : 'Unknown error',
        ip: req.ip,
        path: req.path
      });

      res.status(500).json({ error: "Internal Server Error" });
    }
  }
}
