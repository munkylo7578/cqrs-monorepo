import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import {
  FORWARDS,
  jsonEvent,
  KurrentDBClient,
  START,
  SubscribeToAllOptions,
} from '@kurrent/kurrentdb-client';
import { Class } from 'type-fest';

import {
  defaultEventStoreConfig,
  type EventStoreConfig,
} from './eventstore.config';
import { getFirstCamelPart } from '../utils';
import { BaseEvent } from '../events/base.event';

@Injectable()
export class EventStoreService implements OnModuleInit, OnModuleDestroy {
  private client: KurrentDBClient;

  constructor(
    private readonly config: EventStoreConfig = defaultEventStoreConfig,
  ) {}

  onModuleInit(): void {
    this.initializeClient();
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
  }

  private initializeClient(): void {
    const connectionString =
      this.config.connectionString ||
      `kurrentdb://${this.config.username || 'admin'}:${this.config.password || 'changeit'}@${this.config.hostname}:${this.config.port}?tls=${!this.config.insecure}`;

    this.client = KurrentDBClient.connectionString(connectionString);
  }

  getClient(): KurrentDBClient {
    if (!this.client) {
      this.initializeClient();
    }
    return this.client;
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.dispose();
    }
  }

  async appendToStream(streamName: string, events: any[], options?: any) {
    const client = this.getClient();
    return await client.appendToStream(streamName, events, options);
  }

  readStream(streamName: string, options?: { maxCount?: number }) {
    const client = this.getClient();
    return client.readStream(streamName, {
      fromRevision: START,
      direction: FORWARDS,
      maxCount: options?.maxCount,
    });
  }

  subscribeToStream(streamName: string, options?: any) {
    const client = this.getClient();
    return client.subscribeToStream(streamName, options);
  }

  subscribeToAll(options?: SubscribeToAllOptions) {
    const client = this.getClient();
    return client.subscribeToAll(options);
  }

  createJsonEvent(type: string, data: Record<string, unknown>) {
    return jsonEvent({
      type,
      data,
    });
  }

  async setStreamMaxAge(streamName: string, maxAgeSeconds: number): Promise<void> {
    const client = this.getClient();
    await client.setStreamMetadata(streamName, { maxAge: maxAgeSeconds });
  }

  async mapAndAppend<T extends Record<string, unknown> & { id: string }>(
    eventData: T,
    eventClass: Class<BaseEvent>,
    options?: { maxAgeSeconds?: number },
  ) {
    const eventName = eventClass.name.replace('Event', '');

    const event = this.createJsonEvent(eventName, { ...eventData });
    const streamName = `${getFirstCamelPart(eventClass).toLowerCase()}-${eventData.id}`;
    await this.appendToStream(streamName, [event]);

    const maxAge = options?.maxAgeSeconds ?? this.config.maxAgeSeconds;
    if (maxAge != null && maxAge > 0) {
      await this.setStreamMaxAge(streamName, maxAge);
    }
  }
}
