import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { createRoutes } from './routes';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(db?: PrismaClient) {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(createRoutes(db));
  app.use(errorHandler);

  return app;
}
