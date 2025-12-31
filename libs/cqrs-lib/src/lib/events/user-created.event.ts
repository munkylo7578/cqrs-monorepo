import { BaseEvent } from "./base.event";

export class UserCreatedEvent extends BaseEvent {
  constructor(
    id: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly email: string,
  ) {
    super(id);
  }
}

