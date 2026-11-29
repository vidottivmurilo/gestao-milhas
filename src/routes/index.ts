import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { CadastroController } from '../controllers/CadastroController';
import { EstoqueController } from '../controllers/EstoqueController';
import { VendaController } from '../controllers/VendaController';
import { LoteController } from '../controllers/LoteController';
import { DashboardController } from '../controllers/DashboardController';
import { RelatorioController } from '../controllers/RelatorioController';
import { TransferenciaController } from '../controllers/TransferenciaController';

export function createRoutes(db?: PrismaClient): Router {
  const router = Router();

  const cadastroController = new CadastroController();
  const estoqueController = new EstoqueController();
  const vendaController = new VendaController(db);
  const loteController = new LoteController();
  const dashboardController = new DashboardController(db);
  const relatorioController = new RelatorioController();
  const transferenciaController = new TransferenciaController();

  router.get('/dashboard', dashboardController.getDashboard);
  router.get('/relatorios/cpfs', relatorioController.getRelatorioCpfs);
  router.post('/simulador/transferencia', transferenciaController.simular);

  router.post('/contas', cadastroController.criarConta);
  router.get('/contas', cadastroController.getContas);
  router.put('/contas/:id', cadastroController.editarConta);
  router.delete('/contas/:id', cadastroController.excluirConta);

  router.post('/programas', cadastroController.criarPrograma);
  router.get('/programas', cadastroController.getProgramas);
  router.put('/programas/:id', cadastroController.editarPrograma);
  router.delete('/programas/:id', cadastroController.excluirPrograma);

  router.post('/contas-programas', cadastroController.vincular);
  router.get('/contas-programas', cadastroController.getVinculos);
  router.delete('/contas-programas/:id', cadastroController.excluirVinculo);

  router.post('/estoque/entrada', estoqueController.registrarEntrada);
  router.post('/estoque/transferir', estoqueController.transferir);
  router.post('/estoque/ajustar', estoqueController.ajustarSaldo);
  router.get('/estoque', estoqueController.getEstoque);
  router.delete('/estoque/:id', estoqueController.excluirEntrada);

  router.post('/vendas', vendaController.registrarVenda);
  router.get('/vendas', vendaController.getVendas);
  router.delete('/vendas/:id', vendaController.excluirVenda);

  router.get('/lotes/status', loteController.getStatus);
  router.post('/lotes/fechar', loteController.fecharLote);
  router.post('/lotes', loteController.criarLote);
  router.put('/lotes/:id', loteController.editarLote);
  router.delete('/lotes/:id', loteController.excluirLote);

  return router;
}

export const routes = createRoutes();
