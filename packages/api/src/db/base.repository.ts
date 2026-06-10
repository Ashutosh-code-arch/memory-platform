import type { Pool, PoolClient, QueryResult } from "pg";
import { createLogger } from "@/lib/logger.js";

export interface QueryOptions {
  client?: PoolClient;
}

export class BaseRepository {
  protected readonly log;

  constructor(
    protected readonly pool: Pool,
    logContext: string,
  ) {
    this.log = createLogger(logContext);
  }

  protected async query<T extends Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
    options: QueryOptions = {},
  ): Promise<QueryResult<T>> {
    const client = options.client ?? this.pool;
    const start = Date.now();

    try {
      const result = await client.query<T>(sql, params);
      this.log.debug({ durationMs: Date.now() - start, rows: result.rowCount }, "Query executed");
      return result;
    } catch (err) {
      this.log.error(
        { err, sql: sql.slice(0, 200), durationMs: Date.now() - start },
        "Query failed",
      );
      throw this.normalizeDbError(err);
    }
  }

  protected async transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await fn(client);
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  private normalizeDbError(err: unknown): Error {
    if (err instanceof Error) {
      const pgErr = err as Error & { code?: string };
      if (pgErr.code === "23505") {
        return Object.assign(new Error("Resource already exists"), {
          code: "CONFLICT",
          cause: err,
        });
      }
      if (pgErr.code === "23503") {
        return Object.assign(new Error("Referenced resource not found"), {
          code: "NOT_FOUND",
          cause: err,
        });
      }
    }
    return err instanceof Error ? err : new Error(String(err));
  }
}
