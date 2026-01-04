import { ClientApp } from '@/components/ClientApp';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30">
      {/* Header */}
      <header className="p-6 border-b border-slate-900 sticky top-0 bg-slate-950/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tighter bg-gradient-to-br from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Kinellum
          </h1>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span>Phase 1: Ingestion</span>
          </div>
        </div>
      </header>

      <ClientApp />
    </main>
  );
}
