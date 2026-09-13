import { Router } from 'express';
import { SimuladorController } from '../controllers/SimuladorController';
import { EstoqueController } from '../controllers/EstoqueController';

const routes = Router();
const simuladorController = new SimuladorController();
const estoqueController = new EstoqueController();

routes.get('/', (req, res) => {
  res.json({ message: 'Gestão de Milhas API Operacional!' });
});

routes.post('/simulador/compra', simuladorController.simularCompra);
routes.post('/estoque/entrada', estoqueController.registrarEntrada);

export { routes };
