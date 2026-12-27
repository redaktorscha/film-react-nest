import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;
  const service = { getFilms: jest.fn(), getSchedule: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();
    controller = module.get(FilmsController);
  });

  it('возвращает список фильмов из сервиса', async () => {
    const films = { total: 1, items: [{ id: 'film', title: 'Премьера' }] };
    service.getFilms.mockResolvedValue(films);
    await expect(controller.getFilms()).resolves.toEqual(films);
    expect(service.getFilms).toHaveBeenCalledTimes(1);
  });

  it('запрашивает расписание по идентификатору фильма', async () => {
    const schedule = { total: 1, items: [{ id: 'session', taken: ['1:2'] }] };
    service.getSchedule.mockResolvedValue(schedule);
    await expect(controller.getSchedule('film')).resolves.toEqual(schedule);
    expect(service.getSchedule).toHaveBeenCalledWith('film');
  });

  it('передаёт ошибку сервиса для неизвестного фильма', async () => {
    const error = new NotFoundException();
    service.getSchedule.mockRejectedValue(error);
    await expect(controller.getSchedule('missing')).rejects.toBe(error);
  });
});
