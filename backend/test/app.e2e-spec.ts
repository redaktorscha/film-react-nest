import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { FilmsController } from '../src/films/films.controller';
import { FilmsService } from '../src/films/films.service';
import { OrderController } from '../src/order/order.controller';
import { OrderService } from '../src/order/order.service';
import { FILMS_REPOSITORY } from '../src/repository/contracts/films.repository';
import { ORDERS_REPOSITORY } from '../src/repository/contracts/orders.repository';

describe('API афиши', () => {
  let app: INestApplication;
  const film = {
    id: 'a3886e03-e9aa-4686-bf60-5fb7a62fcead',
    title: 'Премьера',
  };
  const session = {
    id: '3da32992-1275-4bdd-8099-417d142d1a96',
    daytime: '2026-12-27T18:00:00Z',
    hall: 1,
    rows: 5,
    seats: 10,
    price: 350,
    taken: ['1:1'],
  };
  const ticket = {
    film: film.id,
    session: session.id,
    daytime: session.daytime,
    row: 1,
    seat: 2,
    price: 100,
  };
  const order = {
    email: 'user@example.com',
    phone: '+79991234567',
    tickets: [ticket],
  };
  const films = {
    findAll: jest.fn().mockResolvedValue([film]),
    findById: jest.fn(async (id: string) =>
      id === film.id ? { ...film, schedule: [session] } : null,
    ),
    reserveSeat: jest.fn().mockResolvedValue(true),
    releaseSeat: jest.fn().mockResolvedValue(true),
  };
  const orders = { create: jest.fn() };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [FilmsController, OrderController],
      providers: [
        FilmsService,
        OrderService,
        { provide: FILMS_REPOSITORY, useValue: films },
        { provide: ORDERS_REPOSITORY, useValue: orders },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => app.close());

  it('GET /films возвращает каталог', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200, { total: 1, items: [film] }));

  it('GET /films/:id/schedule возвращает расписание', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films/' + film.id + '/schedule')
      .expect(200, { total: 1, items: [session] }));

  it('GET /films/:id/schedule возвращает 404 для неизвестного фильма', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films/missing/schedule')
      .expect(404, { error: 'Фильм не найден' }));

  it('POST /order бронирует место по цене из расписания', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(200);
    expect(body).toEqual({
      total: 1,
      items: [{ ...ticket, id: expect.any(String), price: session.price }],
    });
    expect(films.reserveSeat).toHaveBeenCalledWith(film.id, session.id, '1:2');
    expect(orders.create).toHaveBeenCalledWith(order, body.items);
  });

  it.each([
    ['неверный email', { email: 'invalid' }],
    ['пустой список билетов', { tickets: [] }],
    ['некорректный ряд', { tickets: [{ ...ticket, row: 0 }] }],
  ])(
    'POST /order отклоняет %s до обращения к репозиториям',
    async (_, changes) => {
      await request(app.getHttpServer())
        .post('/api/afisha/order')
        .send({ ...order, ...changes })
        .expect(400);
      expect(films.findById).not.toHaveBeenCalled();
      expect(films.reserveSeat).not.toHaveBeenCalled();
      expect(orders.create).not.toHaveBeenCalled();
    },
  );

  it('POST /order отклоняет занятое место', async () => {
    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({ ...order, tickets: [{ ...ticket, seat: 1 }] })
      .expect(400, { error: 'Место уже занято' });
    expect(films.reserveSeat).not.toHaveBeenCalled();
    expect(orders.create).not.toHaveBeenCalled();
  });
});
