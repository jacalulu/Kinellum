'use client';

import { useState, useEffect } from 'react';
import { listGooglePhotos } from '@/app/actions/photos';
import { Loader2, Check, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface GooglePhotosPickerProps {
    onSelect: (selectedUrls: string[]) => void;
    onClose: () => void;
}

export function GooglePhotosPicker({ onSelect, onClose }: GooglePhotosPickerProps) {
    const [photos, setPhotos] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [nextPageToken, setNextPageToken] = useState<string | undefined>();

    const fetchPhotos = async (token?: string) => {
        setIsLoading(true);
        try {
            const data = await listGooglePhotos(token);
            setPhotos(prev => token ? [...prev, ...data.mediaItems] : data.mediaItems);
            setNextPageToken(data.nextPageToken);
        } catch (error) {
            console.error("Failed to load Google Photos", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPhotos();
    }, []);

    const toggleSelection = (id: string, url: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const handleImport = () => {
        // Collect URLs of selected items
        // Note: Google Photos URLs are temporary/signed, but for Kinetic we will treat them as source urls.
        // For production, we should download them. For now, we pass the baseUrl (which might expire or need params).
        // baseUrl needs '=d' or similar to be downloadable.
        const selected = photos.filter(p => selectedIds.has(p.id)).map(p => `${p.baseUrl}=w2048-h2048`);
        onSelect(selected);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-slate-900 w-full max-w-4xl h-[80vh] rounded-2xl flex flex-col border border-slate-700 shadow-2xl">
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-blue-400" />
                        Select from Google Photos
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">Close</button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {photos.map((photo) => {
                            const isSelected = selectedIds.has(photo.id);
                            return (
                                <div
                                    key={photo.id}
                                    onClick={() => toggleSelection(photo.id, photo.baseUrl)}
                                    className={cn(
                                        "relative aspect-square cursor-pointer rounded-lg overflow-hidden group border-2 transition-all",
                                        isSelected ? "border-blue-500 ring-2 ring-blue-500/50" : "border-transparent hover:border-slate-500"
                                    )}
                                >
                                    {/* Using standard img for external Google URLs to avoid next/image domain config issues for now */}
                                    <img
                                        src={`${photo.baseUrl}=w400-h400-c`}
                                        alt="Google Photo"
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                    {isSelected && (
                                        <div className="absolute inset-0 bg-blue-500/30 flex items-center justify-center">
                                            <div className="bg-blue-600 rounded-full p-1">
                                                <Check className="w-5 h-5 text-white" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {isLoading && (
                        <div className="py-8 flex justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                    )}

                    {!isLoading && nextPageToken && (
                        <div className="py-8 flex justify-center">
                            <button
                                onClick={() => fetchPhotos(nextPageToken)}
                                className="px-6 py-2 bg-slate-800 rounded-full text-slate-300 hover:bg-slate-700"
                            >
                                Load More
                            </button>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-700 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2.5 text-slate-300 hover:text-white">Cancel</button>
                    <button
                        onClick={handleImport}
                        disabled={selectedIds.size === 0}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-full"
                    >
                        Import {selectedIds.size} Photos
                    </button>
                </div>
            </div>
        </div>
    );
}
