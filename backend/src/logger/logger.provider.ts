import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

export const LOGGER = Symbol('LOGGER');

const type = process.env.LOGGER || 'dev';
if (type !== 'dev' && type !== 'json' && type !== 'tskv') {
  throw new Error('Unsupported LOGGER. Expected dev, json or tskv.');
}

export const loggerProvider = {
  provide: LOGGER,
  useClass: { dev: DevLogger, json: JsonLogger, tskv: TskvLogger }[type],
};
