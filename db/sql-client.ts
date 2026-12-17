import type { Client, InArgs, ResultSet } from "@libsql/client";

export type SqlResult<T = Record<string, unknown>> = {
  results: T[];
  meta: { changes: number };
};

function result<T>(value: ResultSet): SqlResult<T> {
  return {
    results: value.rows.map((row) => Object.fromEntries(
      value.columns.map((column, index) => [column, row[index]]),
    ) as T),
    meta: { changes: value.rowsAffected },
  };
}

// Preserve the existing parameterized SQL and atomic batch behavior on libSQL.
export class SqlStatement {
  private readonly client: Client;
  readonly sql: string;
  readonly args: InArgs;

  constructor(client: Client, sql: string, args: InArgs = []) {
    this.client = client;
    this.sql = sql;
    this.args = args;
  }

  bind(...args: unknown[]): SqlStatement {
    return new SqlStatement(this.client, this.sql, args as InArgs);
  }

  async all<T = Record<string, unknown>>(): Promise<SqlResult<T>> {
    return result<T>(await this.client.execute({ sql: this.sql, args: this.args }));
  }

  async first<T = Record<string, unknown>>(): Promise<T | null> {
    return (await this.all<T>()).results[0] ?? null;
  }

  async run(): Promise<SqlResult> {
    return this.all();
  }
}

export class SqlDatabase {
  private readonly client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  prepare(sql: string): SqlStatement {
    return new SqlStatement(this.client, sql);
  }

  async batch(statements: SqlStatement[]): Promise<SqlResult[]> {
    if (!statements.length) return [];
    const values = await this.client.batch(
      statements.map(({ sql, args }) => ({ sql, args })), "write",
    );
    return values.map((value) => result(value));
  }
}
