export interface DatabasePort {
  query(query: string): Promise<any>;
}
