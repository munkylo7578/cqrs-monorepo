import { SetMetadata } from '@nestjs/common';

export const HANDLES_EVENT_KEY = 'handlesEvent';

export interface HandlesEventOptions {
  eventType: string;
  streamPrefix?: string;
}

export const HandlesEvent = (options: HandlesEventOptions) =>
  SetMetadata(HANDLES_EVENT_KEY, options);


