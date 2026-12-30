import { LoggerService, LogLevel } from '@nestjs/common';
import { inspect } from 'node:util';

export abstract class StructuredLogger implements LoggerService {
  abstract formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string;

  protected serialize(value: unknown): string {
    try {
      return (
        JSON.stringify(value, (_, item) => {
          if (item instanceof Error)
            return {
              name: item.name,
              message: item.message,
              stack: item.stack,
            };
          if (typeof item === 'bigint') return item.toString();
          return item;
        }) ?? 'null'
      );
    } catch {
      return JSON.stringify(inspect(value));
    }
  }

  log(message: unknown, ...params: unknown[]) {
    console.log(this.formatMessage('log', message, ...params));
  }

  error(message: unknown, ...params: unknown[]) {
    console.error(this.formatMessage('error', message, ...params));
  }

  warn(message: unknown, ...params: unknown[]) {
    console.warn(this.formatMessage('warn', message, ...params));
  }

  debug(message: unknown, ...params: unknown[]) {
    console.debug(this.formatMessage('debug', message, ...params));
  }

  verbose(message: unknown, ...params: unknown[]) {
    console.log(this.formatMessage('verbose', message, ...params));
  }

  fatal(message: unknown, ...params: unknown[]) {
    console.error(this.formatMessage('fatal', message, ...params));
  }
}
