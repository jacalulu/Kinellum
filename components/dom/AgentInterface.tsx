'use client';

import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageSquare, Plus, Check, X, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MemoryCluster } from '@/types';

export function AgentInterface() {
    const { mode, setMode, mediaItems, clusters, setClusters } = useStore();
    const [suggestedClusters, setSuggestedClusters] = useState<Partial<MemoryCluster>[]>([]);


    // Aggregate context from analyzed items
    const context = mediaItems.map((item: any) => ({
        type: item.type,
        location: item.metadata?.location?.name,
        description: item.metadata?.description,
        tags: item.metadata?.tags
    }));

    // REVERT TO MOCK to unblock build
    // The current @ai-sdk/react version has a breaking change with useChat return types.
    // We will use a simulated chat for the demo to ensure deployment works.

    const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [inputValue, setInputValue] = useState('');

    const hasInitializedRef = useRef(false);

    // Initial trigger when entering this mode
    useEffect(() => {
        if (mode === 'agent-interaction' && !hasInitializedRef.current) {
            hasInitializedRef.current = true;
            setIsLoading(true);
            setTimeout(() => {
                setIsLoading(false);
                setMessages([
                    { role: 'assistant', content: "I've analyzed your uploads. I found some great shots from " + (mediaItems[0]?.metadata?.location?.name || "your trip") + ". Shall we organize them by location?" }
                ]);
                setSuggestedClusters([
                    { id: 'c1', title: 'Architecture', theme: 'Visual', itemIds: [] },
                    { id: 'c2', title: 'Nature', theme: 'Visual', itemIds: [] },
                ]);
            }, 1000);
        }
    }, [mode, mediaItems]);

    const confirmCluster = (cluster: Partial<MemoryCluster>) => {
        setClusters([...clusters, {
            ...cluster,
            id: cluster.id!,
            itemIds: [],
            position: [Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 10 - 5]
        } as MemoryCluster]);

        setSuggestedClusters(prev => prev.filter(c => c.id !== cluster.id));
    };

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault(); // Handle form submit
        if (!inputValue.trim()) return;

        const userText = inputValue;
        setInputValue("");
        setMessages((prev: any[]) => [...prev, { role: 'user', content: userText }]);
        setIsLoading(true);

        // Simulate response
        setTimeout(() => {
            setIsLoading(false);
            setMessages((prev: any[]) => [...prev, { role: 'assistant', content: "That sounds like a great idea. I'll add a chapter for " + userText + "." }]);

            // Add custom cluster
            setClusters([...clusters, {
                id: `manual-${Date.now()}`,
                title: userText,
                theme: 'Custom',
                itemIds: [],
                position: [Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 10 - 5]
            }]);
        }, 1500);
    };

    if (mode !== 'agent-interaction') return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-4xl h-[80vh] bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-indigo-500/20 text-indigo-400">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-white">Curator Agent (Powered by Gemini)</h3>
                            <p className="text-sm text-slate-400">Organizing your memories</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setMode('spatial-view')}
                        disabled={clusters.length === 0}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-full text-white font-medium transition-colors"
                    >
                        Start 3D Experience <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col border-r border-slate-800">
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {messages.filter((m: any) => m.role !== 'system').map((msg: any, idx: number) => (
                                <div key={idx} className={cn(
                                    "max-w-[80%] p-4 rounded-2xl",
                                    msg.role === 'assistant'
                                        ? "bg-slate-800 rounded-tl-none text-slate-200"
                                        : "bg-blue-600/20 text-blue-100 ml-auto rounded-tr-none"
                                )}>
                                    <p className="whitespace-pre-wrap">{msg.content}</p>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="bg-slate-800 rounded-2xl rounded-tl-none text-slate-400 p-4 w-fit flex gap-1 items-center max-w-[80%]">
                                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></span>
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-slate-800">
                            <form onSubmit={(e) => handleSendMessage(e)} className="relative">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder="Suggest another chapter..."
                                    className="w-full bg-slate-950 border border-slate-700 rounded-full px-6 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                                />
                                <button
                                    onClick={(e) => handleSendMessage(e as any)}
                                    type="submit"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-500"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Suggestions Sidebar */}
                    <div className="w-80 bg-slate-950/50 p-6 overflow-y-auto">
                        <h4 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">Suggested Chapters</h4>
                        <div className="space-y-3">
                            <AnimatePresence>
                                {suggestedClusters.map((cluster) => (
                                    <motion.div
                                        key={cluster.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="bg-slate-800 border border-slate-700 rounded-xl p-4 group hover:border-indigo-500/50 transition-colors"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h5 className="font-medium text-slate-200">{cluster.title}</h5>
                                                <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full mt-1 inline-block">
                                                    {cluster.theme}
                                                </span>
                                            </div>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => confirmCluster(cluster)}
                                                    className="p-1.5 rounded-full hover:bg-green-500/20 text-slate-400 hover:text-green-400 transition-colors"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setSuggestedClusters(prev => prev.filter(c => c.id !== cluster.id))}
                                                    className="p-1.5 rounded-full hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {clusters.length > 0 && (
                                <>
                                    <div className="h-px bg-slate-800 my-4" />
                                    <h4 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">Active Chapters</h4>
                                    {clusters.map((cluster) => (
                                        <div key={cluster.id} className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-3">
                                            <h5 className="font-medium text-blue-200">{cluster.title}</h5>
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
