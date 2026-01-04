'use client';

import { MediaUpload } from '@/components/dom/MediaUpload';
import { MediaList } from '@/components/dom/MediaList';
import { AgentInterface } from '@/components/dom/AgentInterface';
import { CanvasView } from '@/components/canvas/CanvasView';
import { NarrativeDirector } from '@/components/dom/NarrativeDirector';
import { GlobalProgressBar } from '@/components/dom/GlobalProgressBar';
import { useMockAnalysis } from '@/hooks/useMockAnalysis';
import { useStore } from '@/lib/store';
import { Loader2, Clapperboard } from 'lucide-react';
import { cn } from '@/lib/utils';

import { SessionProvider } from 'next-auth/react';
// ... existing imports

export function ClientApp({ session }: { session: any }) {
    useMockAnalysis();
    const { mediaItems, mode, setMode } = useStore();

    const isAllReady = mediaItems.length > 0 && mediaItems.every(i => i.status === 'ready');

    return (
        <SessionProvider session={session}>
            <GlobalProgressBar />
            <CanvasView />
            <NarrativeDirector />

            {/* Spatial View HUD */}
            {mode === 'spatial-view' && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
                    <button
                        onClick={() => setMode('narrative-selection')}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                    >
                        <Clapperboard className="w-5 h-5 fill-black" />
                        Enter Director Mode
                    </button>
                </div>
            )}

            {/* 2D UI Layer - Only visible if NOT in spatial/narrative view */}
            <div className={cn("relative z-10 transition-opacity duration-500", (mode === 'spatial-view' || mode === 'narrative-selection' || mode === 'generation') ? 'opacity-0 pointer-events-none' : 'opacity-100')}>
                <div className="py-12 relative">
                    <div className="text-center space-y-4 mb-12">
                        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
                            Start your journey
                        </h2>
                        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                            Upload your raw photos and videos. We'll organize them into a beautiful 3D experience.
                        </p>
                    </div>

                    <MediaUpload />
                    <MediaList />

                    {/* Transition Button */}
                    <div className="fixed bottom-12 left-0 right-0 flex justify-center pointer-events-none">
                        <button
                            onClick={() => setMode('agent-interaction')}
                            disabled={!isAllReady}
                            className={cn(
                                "pointer-events-auto px-8 py-4 rounded-full font-bold text-lg shadow-2xl transition-all duration-500 flex items-center gap-3",
                                isAllReady
                                    ? "bg-blue-600 hover:bg-blue-500 text-white translate-y-0 opacity-100"
                                    : "bg-slate-800 text-slate-500 translate-y-20 opacity-0"
                            )}
                        >
                            {isAllReady ? "Start Curation" : "Analyzing Media..."}
                            {!isAllReady && mediaItems.length > 0 && <Loader2 className="w-5 h-5 animate-spin" />}
                        </button>
                    </div>

                    <AgentInterface />
                </div>
            </div>
        </SessionProvider>
    );
}
