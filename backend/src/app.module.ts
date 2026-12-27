import 'dotenv/config';
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ConfigModule } from '@nestjs/config';
import * as path from 'node:path';

import { configProvider } from './app.config.provider';
import { loggerProvider } from './logger/logger.provider';
import { FilmsController } from './films/films.controller';
import { FilmsService } from './films/films.service';
import { OrderController } from './order/order.controller';
import { OrderService } from './order/order.service';
import { MongoRepositoryModule } from './repository/mongo/mongo-repository.module';
import { PostgresRepositoryModule } from './repository/postgres/postgres-repository.module';

const driver = process.env.DATABASE_DRIVER || 'postgres';
if (driver !== 'mongodb' && driver !== 'postgres') {
  throw new Error(`Unsupported DATABASE_DRIVER: ${driver}`);
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    driver === 'postgres' ? PostgresRepositoryModule : MongoRepositoryModule,
    ServeStaticModule.forRoot({
      rootPath: path.join(__dirname, '..', 'public', 'content', 'afisha'),
      serveRoot: '/content/afisha',
    }),
  ],
  controllers: [FilmsController, OrderController],
  providers: [configProvider, loggerProvider, FilmsService, OrderService],
})
export class AppModule {}
