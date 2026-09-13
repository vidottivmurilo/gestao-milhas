import express from 'express';
import cors from 'cors';
import { routes } from './routes';
import { errorHandler } from './middlewares/errorHandler';
import 'express-async-errors';

const app = express();

app.use(cors());
app.use(express.json());
app.use(routes);

app.use(errorHandler);

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(🚀 Servidor voando na porta );
});
