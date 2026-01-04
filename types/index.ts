export interface MediaItem {
    id: string;
    url: string;
    type: 'photo' | 'video';
    file?: File; // Keep reference to raw file for initial preview (optional for remote items)
    metadata?: {
        date?: string;
        location?: {
            lat: number;
            lng: number;
            name?: string;
        };
        description?: string;
        tags?: string[];
        width?: number;
        height?: number;
    };
    status: 'uploading' | 'analyzing' | 'ready' | 'error';
    progress: number;
}

export interface MemoryCluster {
    id: string;
    title: string;
    theme: string; // e.g., "Architecture", "Food", "Nature"
    description?: string;
    itemIds: string[];
    position: [number, number, number]; // x, y, z for 3D space
}

export interface NarrativeStyle {
    id: string;
    name: string;
    description: string;
    mood: 'energetic' | 'calm' | 'sentimental' | 'dramatic';
}

export type AppState = 'ingestion' | 'agent-interaction' | 'spatial-view' | 'narrative-selection' | 'generation';
