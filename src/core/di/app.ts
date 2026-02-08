import express from "express";
import dotenv from "dotenv";
import { UserModule } from "@core/di/user";
import { setupSecurityMiddlewares } from "@core/middleware";
import { logger } from "@core/logger";

dotenv.config();

export function resolveApp() {
  const app = express();

  setupSecurityMiddlewares(app);

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  const { httpRegisterUserHandler } = UserModule.resolve();

  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development"
    });
  });

  app.post("/api/users", (req, res) => httpRegisterUserHandler.handle(req, res));

  app.use((req, res) => {
    res.status(404).json({
      error: "Not Found",
      message: "The requested resource was not found",
      path: req.path
    });
  });

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const isDevelopment = process.env.NODE_ENV === 'development';

    logger.error('Global error handler', {
      error: err.message,
      stack: isDevelopment ? err.stack : undefined
    });

    res.status(500).json({
      error: "Internal Server Error",
      message: isDevelopment ? err.message : "An unexpected error occurred",
      ...(isDevelopment && { stack: err.stack })
    });
  });

  return app;
}
