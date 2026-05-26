export interface CommandHandler<TCommand, TResult = void> {
  execute(command: TCommand): TResult | Promise<TResult>;
}

type CommandType<TCommand> = new (...args: any[]) => TCommand;

export class CommandBus {
  private readonly handlers = new Map<CommandType<unknown>, CommandHandler<unknown, unknown>>();

  register<TCommand, TResult>(
    commandType: CommandType<TCommand>,
    handler: CommandHandler<TCommand, TResult>,
  ) {
    this.handlers.set(
      commandType as CommandType<unknown>,
      handler as CommandHandler<unknown, unknown>,
    );

    return this;
  }

  execute<TCommand, TResult = void>(command: TCommand): TResult | Promise<TResult> {
    const commandType = command?.constructor as CommandType<unknown>;
    const handler = this.handlers.get(commandType);

    if (!handler) {
      throw new Error(`Command handler is not registered: ${commandType.name}`);
    }

    return handler.execute(command) as TResult | Promise<TResult>;
  }
}
