import express from 'express';
import { routes } from './routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();
app.use(express.json());

app.use(routes);
app.use(errorHandler);

app.listen(3333, () => console.log('🚀 Server is running on port 3333'));
