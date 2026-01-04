'use client';

import { useState, useRef, useCallback } from 'react';
import { upload } from '@vercel/blob/client';
import { useStore } from '@/lib/store';
import { MediaItem } from '@/types';
import { Upload, FileVideo, FileImage, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

import { signIn, useSession } from 'next-auth/react';
import { GooglePhotosPicker } from './GooglePhotosPicker';
import { Image as ImageIcon } from 'lucide-react';

export function MediaUpload() {
    const [isDragging, setIsDragging] = useState(false);
    const [showPhotosPicker, setShowPhotosPicker] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { addMediaItems, updateMediaItem } = useStore();
    const { data: session } = useSession();

    const processFiles = async (files: File[]) => {
        const newItems: MediaItem[] = files.map((file) => ({
            id: Math.random().toString(36).substring(7),
            url: URL.createObjectURL(file), // Temporary preview
            type: file.type.startsWith('image') ? 'photo' : 'video',
            file,
            status: 'uploading',
            progress: 0,
        }));

        addMediaItems(newItems);

        // Upload each file
        newItems.forEach(async (item) => {
            try {
                const file = item.file;
                if (!file) return;
                const blob = await upload(file.name, file, {
                    access: 'public',
                    handleUploadUrl: '/api/upload',
                    onUploadProgress: (progressEvent) => {
                        updateMediaItem(item.id, {
                            progress: progressEvent.percentage,
                            // If 100%, move to analyzing phase (mock)
                            status: progressEvent.percentage === 100 ? 'analyzing' : 'uploading'
                        });
                    },
                });

                updateMediaItem(item.id, {
                    url: blob.url,
                    status: 'analyzing',
                    progress: 100
                });

            } catch (error) {
                console.warn('Upload failed (expected without BLOB_READ_WRITE_TOKEN); falling back to mock mode for demo.', error);

                // FALLBACK FOR LOCAL DEMO:
                setTimeout(() => {
                    updateMediaItem(item.id, {
                        url: item.url, // Keep the local preview URL
                        status: 'analyzing',
                        progress: 100
                    });
                }, 1000);
            }
        });
    };

    const handleGooglePhotosSelect = (urls: string[]) => {
        const newItems: MediaItem[] = urls.map((url) => ({
            id: Math.random().toString(36).substring(7),
            url,
            type: 'photo',
            status: 'analyzing', // Skip upload, go straight to analysis
            progress: 100,
        }));

        addMediaItems(newItems);
        setShowPhotosPicker(false);
    };


    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) {
            processFiles(Array.from(e.dataTransfer.files));
        }
    }, []);

    const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.length) {
            processFiles(Array.from(e.target.files));
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-6 space-y-8">
            <div
                className={cn(
                    "relative border-2 border-dashed rounded-xl p-12 transition-all duration-200 ease-in-out cursor-pointer group flex flex-col items-center justify-center gap-4",
                    isDragging
                        ? "border-blue-500 bg-blue-50/10 scale-[1.02]"
                        : "border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 bg-slate-900/50"
                )}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={(e) => {
                    // Prevent triggering file input when clicking buttons inside this zone
                    if ((e.target as HTMLElement).closest('button')) return;
                    fileInputRef.current?.click();
                }}
            >
                <input
                    type="file"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={onFileSelect}
                    accept="image/*,video/*"
                />

                <div className="p-4 rounded-full bg-slate-800 group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-blue-400" />
                </div>

                <div className="text-center space-y-2">
                    <h3 className="text-xl font-medium text-slate-200">
                        Drop your memories here
                    </h3>
                    <p className="text-sm text-slate-400">
                        or click to select photos and videos
                    </p>
                </div>

                {/* Auth / Import Section */}
                <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col items-center gap-3 w-full">
                    {!session ? (
                        <button
                            onClick={(e) => { e.stopPropagation(); signIn('google'); }}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 rounded-full font-medium hover:bg-slate-200 transition-colors z-20"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            Connect Google Photos
                        </button>
                    ) : (
                        <button
                            onClick={(e) => { e.stopPropagation(); setShowPhotosPicker(true); }}
                            className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-blue-400 border border-slate-700/50 hover:bg-slate-700 hover:border-blue-500/50 rounded-full font-medium transition-all z-20"
                        >
                            <ImageIcon className="w-5 h-5" />
                            Import from Google Photos
                        </button>
                    )}
                </div>
            </div>

            {/* Photos Picker Modal */}
            {showPhotosPicker && (
                <GooglePhotosPicker
                    onSelect={handleGooglePhotosSelect}
                    onClose={() => setShowPhotosPicker(false)}
                />
            )}
        </div>
    );
}
