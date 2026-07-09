export default interface IDatabaseService {
  connect(): Promise<void>;

  executeQuery<T>(query: string, params?: any[]): Promise<T>;
  executeTransaction(
    queries: { query: string; params?: any[] }[]
  ): Promise<void>;
}
