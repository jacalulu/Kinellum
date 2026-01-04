import { create } from 'zustand';
import { MediaItem, MemoryCluster, AppState, NarrativeStyle } from '@/types';

interface KinellumStore {
    mode: AppState;
    setMode: (mode: AppState) => void;

    mediaItems: MediaItem[];
    addMediaItems: (items: MediaItem[]) => void;
    updateMediaItem: (id: string, updates: Partial<MediaItem>) => void;
    removeMediaItem: (id: string) => void;

    clusters: MemoryCluster[];
    setClusters: (clusters: MemoryCluster[]) => void;
    moveItemToCluster: (itemId: string, clusterId: string) => void;

    selectedStyle: NarrativeStyle | null;
    setStyle: (style: NarrativeStyle) => void;
}

export const useStore = create<KinellumStore>((set) => ({
    mode: 'ingestion',
    setMode: (mode) => set({ mode }),

    mediaItems: [],
    addMediaItems: (items) =>
        set((state) => ({ mediaItems: [...state.mediaItems, ...items] })),

    updateMediaItem: (id, updates) =>
        set((state) => ({
            mediaItems: state.mediaItems.map((item) =>
                item.id === id ? { ...item, ...updates } : item
            ),
        })),

    removeMediaItem: (id) =>
        set((state) => ({
            mediaItems: state.mediaItems.filter((item) => item.id !== id),
        })),

    clusters: [],
    setClusters: (clusters) => set({ clusters }),
    moveItemToCluster: (itemId, clusterId) =>
        set((state) => {
            // Remove item from any existing cluster first? 
            // For now, naive implementation: just ensure it's in the target cluster's list
            // Realistically we need to update the cluster objects.
            const newClusters = state.clusters.map(c => {
                if (c.id === clusterId) {
                    return { ...c, itemIds: [...c.itemIds, itemId] };
                }
                // Remove from others if necessary (depending on logic if item can be in multiple)
                return { ...c, itemIds: c.itemIds.filter(id => id !== itemId) };
            });
            return { clusters: newClusters };
        }),

    selectedStyle: null,
    setStyle: (style) => set({ selectedStyle: style }),
}));
