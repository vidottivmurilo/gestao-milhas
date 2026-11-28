import { Router } from 'express';
import { CadastroController } from '../controllers/CadastroController';
import { EstoqueController } from '../controllers/EstoqueController';
import { VendaController } from '../controllers/VendaController';
import { LoteController } from '../controllers/LoteController';
import { DashboardController } from '../controllers/DashboardController';
import { RelatorioController } from '../controllers/RelatorioController';
import { TransferenciaController } from '../controllers/TransferenciaController';

export const routes = Router();

const cadastroController = new CadastroController();
const estoqueController = new EstoqueController();
const vendaController = new VendaController();
const loteController = new LoteController();
const dashboardController = new DashboardController();
const relatorioController = new RelatorioController();
const transferenciaController = new TransferenciaController();

routes.get('/dashboard', dashboardController.getDashboard);
routes.get('/relatorios/cpfs', relatorioController.getRelatorioCpfs);
routes.post('/simulador/transferencia', transferenciaController.simular);

routes.post('/contas', cadastroController.criarConta);
routes.get('/contas', cadastroController.getContas);
routes.put('/contas/:id', cadastroController.editarConta);
routes.delete('/contas/:id', cadastroController.excluirConta);

routes.post('/programas', cadastroController.criarPrograma);
routes.get('/programas', cadastroController.getProgramas);
routes.put('/programas/:id', cadastroController.editarPrograma);
routes.delete('/programas/:id', cadastroController.excluirPrograma);

routes.post('/contas-programas', cadastroController.vincular);
routes.get('/contas-programas', cadastroController.getVinculos);
routes.delete('/contas-programas/:id', cadastroController.excluirVinculo);

routes.post('/estoque/entrada', estoqueController.registrarEntrada);
routes.post('/estoque/transferir', estoqueController.transferir);
routes.post('/estoque/ajustar', estoqueController.ajustarSaldo);
routes.get('/estoque', estoqueController.getEstoque);
routes.delete('/estoque/:id', estoqueController.excluirEntrada);

routes.post('/vendas', vendaController.registrarVenda);
routes.get('/vendas', vendaController.getVendas);
routes.delete('/vendas/:id', vendaController.excluirVenda);

routes.get('/lotes/status', loteController.getStatus);
routes.post('/lotes/fechar', loteController.fecharLote);
routes.post('/lotes', loteController.criarLote);
routes.put('/lotes/:id', loteController.editarLote);
routes.delete('/lotes/:id', loteController.excluirLote);
