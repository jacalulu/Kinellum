'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { motion } from 'framer-motion';
import { Film, Music, Wand2, PlayCircle, Share2, Check } from 'lucide-react';

const STYLES = [
    { id: 'high-energy', name: 'High Energy Vlog', mood: 'energetic', description: 'Fast cuts, upbeat music, dynamic transitions.' },
    { id: 'cinematic', name: 'Cinematic Journey', mood: 'sentimental', description: 'Slower pans, emotional score, color grading.' },
    { id: 'vintage', name: 'Vintage 8mm', mood: 'calm', description: 'Retro filters, grain, acoustic track.' }
];

export function NarrativeDirector() {
    const { mode, setMode, selectedStyle, setStyle } = useStore();
    const [generativeStep, setGenerativeStep] = useState<'idle' | 'generating' | 'done'>('idle');

    if (mode !== 'narrative-selection' && mode !== 'generation') return null;

    const handleGenerate = () => {
        setGenerativeStep('generating');
        // Simulate generation
        setTimeout(() => {
            setGenerativeStep('done');
        }, 4000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            {mode === 'narrative-selection' && (
                <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700 p-8 rounded-2xl max-w-4xl w-full pointer-events-auto shadow-2xl">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-white mb-2">Director's Cut</h2>
                        <p className="text-slate-400">Choose a style for your memory travelogue.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                        {STYLES.map((style) => (
                            <button
                                key={style.id}
                                onClick={() => setStyle({ ...style, id: style.id, mood: style.mood as any })}
                                className={`relative text-left p-6 rounded-xl border transition-all ${selectedStyle?.id === style.id
                                        ? 'bg-blue-600/20 border-blue-500 ring-1 ring-blue-500'
                                        : 'bg-slate-800 border-slate-700 hover:border-slate-600'
                                    }`}
                            >
                                {selectedStyle?.id === style.id && (
                                    <div className="absolute top-2 right-2 p-1 bg-blue-500 rounded-full text-white">
                                        <Check className="w-3 h-3" />
                                    </div>
                                )}
                                <Film className="w-8 h-8 text-blue-400 mb-4" />
                                <h3 className="text-lg font-semibold text-white mb-2">{style.name}</h3>
                                <p className="text-sm text-slate-400">{style.description}</p>
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-center">
                        <button
                            onClick={handleGenerate}
                            disabled={!selectedStyle}
                            className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full text-white font-bold text-lg hover:from-indigo-400 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all"
                        >
                            <Wand2 className="w-5 h-5" /> Generate Montage
                        </button>
                    </div>
                </div>
            )}

            {generativeStep !== 'idle' && (
                <div className="fixed inset-0 bg-black z-[60] flex flex-col items-center justify-center p-8 pointer-events-auto">
                    {generativeStep === 'generating' ? (
                        <div className="text-center space-y-6">
                            <div className="w-24 h-24 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mx-auto" />
                            <h2 className="text-3xl font-light text-white animate-pulse">Stitching memories...</h2>
                            <div className="flex gap-4 text-sm text-slate-500 justify-center">
                                <span>Aligning audio</span>
                                <span>•</span>
                                <span>Color grading</span>
                                <span>•</span>
                                <span>Rendering WebGL</span>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-4xl w-full space-y-8 animate-in fade-in zoom-in duration-700">
                            <div className="aspect-video bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-center group cursor-pointer overflow-hidden relative shadow-2xl">
                                {/* Placeholder for Final Video */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/20 to-purple-900/20" />
                                <PlayCircle className="w-24 h-24 text-white/80 group-hover:text-white transition-colors z-10" />
                                <p className="absolute bottom-4 left-4 text-sm text-white/50 font-mono">FINAL_RENDER_v1.mp4</p>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <h1 className="text-3xl font-bold text-white mb-2">Trip to Italy 2024</h1>
                                    <p className="text-slate-400">Generated with {selectedStyle?.name}</p>
                                </div>
                                <div className="flex gap-4">
                                    <button className="px-6 py-3 bg-white text-black font-semibold rounded-full hover:bg-slate-200 transition-colors flex items-center gap-2">
                                        <Share2 className="w-4 h-4" /> Share
                                    </button>
                                    <button
                                        onClick={() => {
                                            setGenerativeStep('idle');
                                            setMode('spatial-view');
                                        }}
                                        className="px-6 py-3 border border-slate-700 text-white font-semibold rounded-full hover:bg-slate-800 transition-colors"
                                    >
                                        Modify
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
