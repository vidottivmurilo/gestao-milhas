import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Gestão de Milhas PRO',
  description: 'Dashboard premium para gestão de lotes e lucratividade.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={${inter.variable} font-sans antialiased bg-[#0f172a] text-slate-50 min-h-screen}>
        <div className="flex h-screen overflow-hidden">
          <aside className="w-64 border-r border-slate-800/50 bg-slate-900/50 backdrop-blur-xl hidden md:flex flex-col p-6 z-10">
            <h1 className="text-2xl font-bold tracking-tight gradient-text mb-8">
              Sprints & Milhas
            </h1>
            <nav className="flex-1 space-y-2">
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-800/50 text-blue-400 font-medium border border-slate-700/50">
                Dashboard
              </a>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800/30 hover:text-slate-200 transition-colors">
                Lotes Ativos
              </a>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800/30 hover:text-slate-200 transition-colors">
                Simuladores
              </a>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800/30 hover:text-slate-200 transition-colors">
                Estoque Maleável
              </a>
            </nav>
            <div className="pt-4 border-t border-slate-800/50">
              <div className="text-xs text-slate-500 font-medium tracking-wider uppercase mb-3">API Status</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                <span className="text-sm text-slate-400">Online & Sincronizada</span>
              </div>
            </div>
          </aside>

          <main className="flex-1 overflow-y-auto p-6 md:p-10 relative">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[128px] -z-10 mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[128px] -z-10 mix-blend-screen pointer-events-none" />
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
