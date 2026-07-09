import IDatabaseService from "../interfaces/services/IDatabaseService";

import sql from "mssql";

export default class DatabaseService implements IDatabaseService {
  static instance: DatabaseService | null = null;
  constructor() {
    if (DatabaseService.instance) {
      return DatabaseService.instance;
    }
    DatabaseService.instance = this;
  }

  async connect(): Promise<void> {
    try {
      await sql.connect(process.env.DB_STRING_CONNECTION);
    } catch (error) {
      console.error("Error connecting to the database:", error);
      throw error;
    }
  }

  async executeQuery<T>(query: string, params?: any[]): Promise<T> {
    try {
      const request = new sql.Request();
      if (params) {
        params.forEach((value, index) => {
          // Determine the SQL type based on value type
          const sqlType = typeof value === "number" ? sql.Int : sql.NVarChar;
          request.input(`param${index}`, sqlType, value);
        });
      }
      const result = await request.query(query);
      return result.recordset as T;
    } catch (error) {
      console.error("Error executing query:", error);
      throw error;
    }
  }
  async executeTransaction(
    queries: { query: string; params?: any[] }[]
  ): Promise<void> {
    const transaction = new sql.Transaction();
    try {
      await transaction.begin();
      const request = new sql.Request(transaction);

      for (const { query, params } of queries) {
        if (params) {
          params.forEach((param, index) => {
            request.input(`param${index}`, param);
          });
        }
        await request.query(query);
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      console.error("Error executing transaction:", error);
      throw error;
    }
  }
}
