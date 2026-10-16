import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Dashboard | Gestão de Milhas',
  description: 'Sistema ERP de Controle de Milhas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} min-h-screen flex antialiased bg-[#0B1120]`}>
        <aside className="w-64 bg-[#151E32] border-r border-[#1E293B] flex-shrink-0 hidden md:flex flex-col">
          <div className="p-6 border-b border-[#1E293B]">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
              FABRIMILHAS
            </h1>
          </div>
          <nav className="flex-1 overflow-y-auto py-6">
            <div className="px-4 space-y-8">
              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">Visão Executiva</h2>
                <ul className="space-y-1">
                  <li><a href="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg> Dashboard CFO</a></li>
                </ul>
              </div>
              
              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">Cadastros Base</h2>
                <ul className="space-y-1">
                  <li><a href="/cadastros/contas" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> Titulares (CPFs)</a></li>
                  <li><a href="/cadastros/programas" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Programas de Fidelidade</a></li>
                  <li><a href="/cadastros/vinculos" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg> Vínculos & Clubes</a></li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">Operacional</h2>
                <ul className="space-y-1">
                  <li><a href="/estoque" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg> Controle de Estoque</a></li>
                  <li><a href="/vendas" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> Registrador de Vendas</a></li>
                  <li><a href="/cpfs" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> Gestão de CPFs</a></li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">Simuladores</h2>
                <ul className="space-y-1">
                  <li><a href="/simuladores/transferencia" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-[#1E293B] transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> Transferências</a></li>
                </ul>
              </div>
            </div>
          </nav>
        </aside>

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="h-16 bg-[#0B1120] border-b border-[#1E293B] flex items-center justify-between px-8 shadow-sm">
             <div className="flex items-center text-sm font-medium text-slate-400">
               Workspace <span className="mx-2">/</span> <span className="text-white">Operação Principal</span>
             </div>
             <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 text-xs font-medium bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full border border-emerald-500/20">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> API Conectada
               </div>
             </div>
          </header>
          <div className="flex-1 overflow-y-auto p-8">
             {children}
          </div>
        </main>
      </body>
    </html>
  );
}
