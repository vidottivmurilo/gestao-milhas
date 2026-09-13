import { Router } from 'express';
import { SimuladorController } from '../controllers/SimuladorController';

const routes = Router();
const simuladorController = new SimuladorController();

routes.get('/', (req, res) => {
  res.json({ message: 'Gestão de Milhas API Operacional!' });
});

routes.post('/simulador/compra', simuladorController.simularCompra);

export { routes };
