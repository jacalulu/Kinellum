'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import { Suspense } from 'react';
import { useStore } from '@/lib/store';
import { ClusterNodes } from './ClusterNodes';

export function CanvasView() {
    const { mode } = useStore();

    if (mode !== 'spatial-view') return null;

    return (
        <div className="fixed inset-0 z-0 bg-slate-950">
            <Canvas camera={{ position: [0, 0, 20], fov: 50 }}>
                <Suspense fallback={null}>
                    <Environment preset="city" />
                    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} intensity={1.5} />

                    <ClusterNodes />

                    <OrbitControls
                        enablePan={true}
                        enableZoom={true}
                        enableRotate={true}
                        maxDistance={50}
                        minDistance={5}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
}
