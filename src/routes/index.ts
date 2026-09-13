import { Router } from 'express';

const routes = Router();

routes.get('/', (req, res) => {
  res.json({ message: 'Gestão de Milhas API Operacional!' });
});

export { routes };
