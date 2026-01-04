import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { analyzeImage } from '@/app/actions';

export function useMockAnalysis() {
    const { mediaItems, updateMediaItem } = useStore();

    useEffect(() => {
        mediaItems.forEach(async (item) => {
            // Only trigger if status is 'analyzing' and we haven't started processing it yet
            // (We check if it has metadata to avoid re-triggering loops, though status change handles this)
            if (item.status === 'analyzing') {

                let analysis;

                // SAFEGUARD: Server Actions cannot fetch 'blob:' URLs (local files).
                // If we are in local demo mode (no Vercel Blob), skip the real AI analysis to prevent "Failed to fetch" errors.
                if (item.url.startsWith('blob:')) {
                    console.log("Local blob detected: Skipping Server AI analysis for demo mode.");
                    // Artificial delay to mimic analysis
                    await new Promise(r => setTimeout(r, 1500));
                    analysis = {
                        location: "Local Demo Memory",
                        description: "This mood is simulated because local images cannot be sent to the AI server without cloud storage.",
                        tags: ["demo", "local", "simulation"]
                    };
                } else {
                    // Real URL (Vercel Blob) -> Call Server Action
                    analysis = await analyzeImage(item.url);
                }

                updateMediaItem(item.id, {
                    status: 'ready',
                    metadata: {
                        date: new Date().toISOString(),
                        location: {
                            lat: 0,
                            lng: 0,
                            name: analysis.location
                        },
                        description: analysis.description,
                        tags: analysis.tags
                    }
                });
            }
        });
    }, [mediaItems, updateMediaItem]);
}
