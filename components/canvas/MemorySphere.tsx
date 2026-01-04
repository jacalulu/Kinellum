'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture, Html } from '@react-three/drei';
import * as THREE from 'three';
import { MediaItem } from '@/types';
import { useStore } from '@/lib/store';
import { MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface MemorySphereProps {
    item: MediaItem;
    position: [number, number, number];
    clusterId: string;
}

export function MemorySphere({ item, position, clusterId }: MemorySphereProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const texture = useTexture(item.type === 'photo' ? item.url : '/placeholder-video.png'); // Fallback for video for now

    // Animate floating
    useFrame((state) => {
        if (!meshRef.current) return;
        meshRef.current.position.y += Math.sin(state.clock.elapsedTime + position[0]) * 0.002;
    });

    const { clusters, moveItemToCluster } = useStore();

    return (
        <group position={position}>
            <mesh
                ref={meshRef}
                onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(!menuOpen);
                }}
                onPointerOver={() => setHover(true)}
                onPointerOut={() => setHover(false)}
            >
                <sphereGeometry args={[1, 32, 32]} />
                <meshPhysicalMaterial
                    map={texture}
                    transparent
                    opacity={0.9}
                    roughness={0.2}
                    metalness={0.1}
                    transmission={0.2} // Glass-like
                    thickness={0.5}
                />
            </mesh>

            {/* Halo when hovered/selected */}
            {(hovered || menuOpen) && (
                <mesh scale={[1.1, 1.1, 1.1]}>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshBasicMaterial color="#4f46e5" transparent opacity={0.3} wireframe />
                </mesh>
            )}

            {/* Context Menu */}
            {menuOpen && (
                <Html position={[0, 1.5, 0]} center zIndexRange={[100, 0]}>
                    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-lg p-2 min-w-[200px] text-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                            <span className="text-xs font-bold text-slate-400 uppercase">Move to...</span>
                            <button onClick={() => setMenuOpen(false)} className="text-slate-500 hover:text-white">
                                <span className="sr-only">Close</span>×
                            </button>
                        </div>
                        <div className="max-h-40 overflow-y-auto space-y-1">
                            {clusters.map(cluster => (
                                <button
                                    key={cluster.id}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        moveItemToCluster(item.id, cluster.id);
                                        setMenuOpen(false);
                                    }}
                                    className={cn(
                                        "w-full text-left px-2 py-1.5 text-sm rounded hover:bg-blue-600 transition-colors truncate",
                                        cluster.id === clusterId ? "bg-slate-800 text-slate-500 cursor-default" : ""
                                    )}
                                    disabled={cluster.id === clusterId}
                                >
                                    {cluster.title}
                                </button>
                            ))}
                        </div>
                    </div>
                </Html>
            )}
        </group>
    );
}
