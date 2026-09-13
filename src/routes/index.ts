import { Router } from 'express';
import { SimuladorController } from '../controllers/SimuladorController';
import { EstoqueController } from '../controllers/EstoqueController';
import { ClubeController } from '../controllers/ClubeController';
import { TransferenciaController } from '../controllers/TransferenciaController';

const routes = Router();
const simuladorController = new SimuladorController();
const estoqueController = new EstoqueController();
const clubeController = new ClubeController();
const transferenciaController = new TransferenciaController();

routes.get('/', (req, res) => {
  res.json({ message: 'Gestão de Milhas API Operacional!' });
});

routes.post('/simulador/compra', simuladorController.simularCompra);
routes.post('/simulador/transferencia', transferenciaController.simular);
routes.post('/estoque/entrada', estoqueController.registrarEntrada);

routes.post('/clubes', clubeController.criarClube);
routes.post('/clubes/assinar', clubeController.assinarClube);

export { routes };
