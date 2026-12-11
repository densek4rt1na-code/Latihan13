import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { BooksModule } from './books/books.module';
import { LoansModule } from './loans/loans.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config) => ({
        type: 'mariadb',
        host: config.get('DB_HOST') || 'localhost',
        port: Number(config.get('DB_PORT') || 3306),
        username: config.get('DB_USERNAME') || 'root',
        password: config.get('DB_PASSWORD') || '',
        database: config.get('DB_DATABASE') || 'sipustaka_nest',
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    AuthModule,
    BooksModule,
    LoansModule,
  ],
})
export class AppModule {}
