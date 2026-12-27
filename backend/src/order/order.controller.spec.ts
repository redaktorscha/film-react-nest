import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  const service = { createOrder: jest.fn() };
  const ticket = {
    film: 'film',
    session: 'session',
    daytime: '2026-12-27T18:00:00Z',
    row: 1,
    seat: 2,
    price: 350,
  };
  const order = {
    email: 'user@example.com',
    phone: '+79991234567',
    tickets: [ticket],
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();
    controller = module.get(OrderController);
  });

  it('передаёт заказ сервису и возвращает оформленные билеты', async () => {
    const result = { total: 1, items: [{ ...ticket, id: 'ticket' }] };
    service.createOrder.mockResolvedValue(result);
    await expect(controller.createOrder(order)).resolves.toEqual(result);
    expect(service.createOrder).toHaveBeenCalledTimes(1);
    expect(service.createOrder).toHaveBeenCalledWith(order);
  });

  it('передаёт ошибку сервиса при занятом месте', async () => {
    const error = new BadRequestException('Место уже занято');
    service.createOrder.mockRejectedValue(error);
    await expect(controller.createOrder(order)).rejects.toBe(error);
  });
});
