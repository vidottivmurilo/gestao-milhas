import { Router } from 'express';
import { SimuladorController } from '../controllers/SimuladorController';
import { EstoqueController } from '../controllers/EstoqueController';
import { ClubeController } from '../controllers/ClubeController';
import { TransferenciaController } from '../controllers/TransferenciaController';
import { LoteController } from '../controllers/LoteController';
import { VendaController } from '../controllers/VendaController';

const routes = Router();
const simuladorController = new SimuladorController();
const estoqueController = new EstoqueController();
const clubeController = new ClubeController();
const transferenciaController = new TransferenciaController();
const loteController = new LoteController();
const vendaController = new VendaController();

routes.get('/', (req, res) => {
  res.json({ message: 'Gestão de Milhas API Operacional!' });
});

routes.post('/simulador/compra', simuladorController.simularCompra);
routes.post('/simulador/transferencia', transferenciaController.simular);

routes.post('/estoque/entrada', estoqueController.registrarEntrada);
routes.post('/estoque/transferencia', estoqueController.transferir);
routes.post('/estoque/ajustar', estoqueController.ajustarSaldo);

routes.post('/clubes', clubeController.criarClube);
routes.post('/clubes/assinar', clubeController.assinarClube);

routes.post('/lotes', loteController.abrirLote);
routes.post('/lotes/encerrar', loteController.encerrarLote);
routes.get('/lotes/status', loteController.statusLote);

routes.post('/vendas', vendaController.registrarVenda);

export { routes };
