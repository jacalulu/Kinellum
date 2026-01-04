'use client';

import { useStore } from '@/lib/store';
import { FileVideo, FileImage, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export function MediaList() {
    const { mediaItems } = useStore();

    if (mediaItems.length === 0) return null;

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full max-w-6xl mx-auto mt-8 px-4">
            {mediaItems.map((item) => (
                <div key={item.id} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-800 border border-slate-700">
                    {/* Media Preview */}
                    {item.type === 'photo' ? (
                        <div className="relative w-full h-full">
                            <Image
                                src={item.url}
                                alt="preview"
                                fill
                                className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                            />
                        </div>
                    ) : (
                        <video
                            src={item.url}
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                    )}

                    {/* Status Overlay */}
                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 transition-opacity duration-300"
                        style={{ opacity: item.status === 'ready' ? 0 : 1 }}
                    >
                        {item.status === 'uploading' && (
                            <>
                                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                                <span className="text-xs font-mono text-blue-200">{Math.round(item.progress)}%</span>
                            </>
                        )}
                        {item.status === 'analyzing' && (
                            <>
                                <div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
                                <span className="text-xs font-medium text-purple-200 animate-pulse">Analyzing...</span>
                            </>
                        )}
                        {item.status === 'error' && (
                            <XCircle className="w-8 h-8 text-red-500" />
                        )}
                    </div>

                    {/* Type Icon Badge */}
                    <div className="absolute top-2 right-2 p-1.5 rounded-md bg-black/50 backdrop-blur-sm">
                        {item.type === 'photo' ? (
                            <FileImage className="w-4 h-4 text-white/80" />
                        ) : (
                            <FileVideo className="w-4 h-4 text-white/80" />
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
