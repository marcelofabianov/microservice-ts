import { DatabasePort } from "./database";

export class InMemoryDatabaseAdapter implements DatabasePort {
  query(query: string): Promise<any> {
    throw new Error("Method not implemented.");
  }
}
