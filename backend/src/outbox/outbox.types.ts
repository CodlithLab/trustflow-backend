export type OutboxStatus = 'pending' | 'processing' | 'retrying' | 'delivered' | 'failed';

/**
 * Durable domain event. `dedupKey` is stable across retries so every consumer
 * can perform idempotent processing while the relay provides at-least-once
 * delivery.
 *
 * `schemaVersion` records the payload shape in use at write time, enabling
 * safe evolution of the payload structure and correct reprocessing of
 * historical rows without inspecting raw JSON content (#1110).
 */
export interface OutboxEvent<T = unknown> {
  id: string;
  dedupKey: string;
  type: string;
  aggregateType: string;
  aggregateId: string;
  payload: T;
  schemaVersion: number;
  status: OutboxStatus;
  attempts: number;
  nextAttemptAt: number;
  createdAt: string;
  deliveredAt?: string;
  lastError?: string;
  correlationId?: string;
}

/** The subset of Redis MULTI commands used when appending an outbox row. */
export interface OutboxTransaction {
  set(key: string, value: string): OutboxTransaction;
  zadd(key: string, score: number, member: string): OutboxTransaction;
}
