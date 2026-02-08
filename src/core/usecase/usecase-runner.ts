import { DomainEvent, EventPublisherPort } from "@/core/event";

export type AfterExecutionCallback<TOutput> = (output: TOutput) => Promise<DomainEvent[]>;

export class UseCaseRunner<TInput, TOutput> {
  private afterCallbacks: AfterExecutionCallback<TOutput>[] = [];

  constructor(
    private readonly useCase: { Execute(input: TInput): Promise<TOutput> },
    private readonly eventPublisher: EventPublisherPort,
  ) { }

  addAfter(callback: AfterExecutionCallback<TOutput>): this {
    this.afterCallbacks.push(callback);
    return this;
  }

  async execute(input: TInput): Promise<TOutput> {
    const output = await this.useCase.Execute(input);

    const events: DomainEvent[] = [];
    for (const callback of this.afterCallbacks) {
      const callbackEvents = await callback(output);
      events.push(...callbackEvents);
    }

    if (events.length > 0) {
      await this.eventPublisher.publishMany(events);
    }

    return output;
  }
}
