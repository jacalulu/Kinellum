import { useStore } from '@/lib/store';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';


export function GlobalProgressBar() {
    const { mediaItems, mode } = useStore();

    if (mode !== 'ingestion' || mediaItems.length === 0) return null;

    // Calculate progress:
    // - Uploading: 0-50%
    // - Analyzing: 50-90%
    // - Ready: 100%
    const totalProgress = mediaItems.reduce((acc, item) => {
        if (item.status === 'ready') return acc + 100;
        if (item.status === 'analyzing') return acc + 75; // Arbitrary "busy" state
        return acc + (item.progress * 0.5); // Upload is first half
    }, 0);

    const averageProgress = totalProgress / mediaItems.length;
    const isComplete = mediaItems.every(i => i.status === 'ready');

    return (
        <div className="fixed top-0 left-0 right-0 z-[60]">
            <motion.div
                className={cn(
                    "h-1 shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-colors duration-300",
                    isComplete ? "bg-green-500" : "bg-blue-500"
                )}
                initial={{ width: 0 }}
                animate={{ width: `${averageProgress}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
            />
            <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur text-xs font-mono px-3 py-1 rounded-full border border-slate-800 flex items-center gap-2">
                <span className={isComplete ? "text-green-400" : "text-blue-400"}>
                    {isComplete ? 'All Memories Ready' : `Processing: ${Math.round(averageProgress)}%`}
                </span>
            </div>
        </div>
    );
}
