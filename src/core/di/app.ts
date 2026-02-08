import express from "express";
import { UserModule } from "@core/di/user";

export function resolveApp() {
  const app = express();
  app.use(express.json());

  const { httpRegisterUserHandler } = UserModule.resolve();

  app.post("/users", (req, res) => httpRegisterUserHandler.handle(req, res));

  return app;
}
