import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';

@Injectable()
export class TskvLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ) {
    const text =
      typeof message === 'string' ? message : this.serialize(message);
    return [
      'tskv',
      'level=' + level,
      'message=' + this.escape(text),
      'optionalParams=' + this.escape(this.serialize(optionalParams)),
    ].join('\t');
  }

  private escape(value: string) {
    return value
      .replace(/\\/g, '\\\\')
      .replace(/\t/g, '\\t')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\0/g, '\\0');
  }
}
