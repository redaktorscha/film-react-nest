import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('DevLogger', () => {
  it('выводит уровень, контекст и сообщение в формате Nest', () => {
    const write = jest.spyOn(process.stdout, 'write').mockReturnValue(true);
    new DevLogger().log('Запуск', 'App');
    expect(write).toHaveBeenCalledWith(
      expect.stringMatching(/\[Nest\].*LOG.*\[App\].*Запуск.*\n$/),
    );
  });
});

describe('JsonLogger', () => {
  const logger = new JsonLogger();

  it('сохраняет типы данных и порядок параметров в одной строке', () => {
    const message = { text: 'Строка\nс "кавычками"', ids: [1, 2] };
    const line = logger.formatMessage('log', message, 0, false, null, 'App');
    expect(line).not.toContain('\n');
    expect(JSON.parse(line)).toEqual({
      level: 'log',
      message,
      optionalParams: [0, false, null, 'App'],
    });
  });

  it('сохраняет сведения об ошибке и пустой список параметров', () => {
    const error = new TypeError('Ошибка');
    expect(JSON.parse(logger.formatMessage('error', error))).toEqual({
      level: 'error',
      message: { name: 'TypeError', message: 'Ошибка', stack: error.stack },
      optionalParams: [],
    });
  });
});

describe('TskvLogger', () => {
  const logger = new TskvLogger();

  it('разделяет поля табуляцией и сериализует объекты', () => {
    expect(logger.formatMessage('debug', { id: 1 }, { count: 2 }, 'App')).toBe(
      'tskv\tlevel=debug\tmessage={"id":1}\toptionalParams=[{"count":2},"App"]',
    );
  });

  it('экранирует управляющие символы и обратную косую черту', () => {
    expect(logger.formatMessage('log', 'a\tb\nc\rd\0e\\f')).toBe(
      'tskv\tlevel=log\tmessage=a\\tb\\nc\\rd\\0e\\\\f\toptionalParams=[]',
    );
  });

  it('экранирует обратные косые черты в JSON параметров', () => {
    expect(logger.formatMessage('warn', 'test', 'a\nb')).toBe(
      'tskv\tlevel=warn\tmessage=test\toptionalParams=["a\\\\nb"]',
    );
  });
});

describe.each([JsonLogger, TskvLogger])('%p', (Logger) => {
  it.each([
    ['log', 'log'],
    ['error', 'error'],
    ['warn', 'warn'],
    ['debug', 'debug'],
    ['verbose', 'log'],
    ['fatal', 'error'],
  ] as const)('%s выводит одну запись через console.%s', (level, method) => {
    const output = jest.spyOn(console, method).mockImplementation(() => {});
    const logger = new Logger();
    logger[level]('test', 1, 'App');
    expect(output).toHaveBeenCalledTimes(1);
    expect(output).toHaveBeenCalledWith(
      logger.formatMessage(level, 'test', 1, 'App'),
    );
  });
});
