'use client';

import { useStore } from '@/lib/store';
import { MemorySphere } from './MemorySphere';
import { Text } from '@react-three/drei';
import { useMemo } from 'react';

export function ClusterNodes() {
    const { clusters, mediaItems } = useStore();

    return (
        <>
            {clusters.map((cluster) => {
                // Find items belonging to this cluster
                // Note: In a real app we might want a better data structure
                const clusterItems = mediaItems.filter(item =>
                    cluster.itemIds.includes(item.id) ||
                    (cluster.itemIds.length === 0 && false) // Handle unassigned if needed
                );

                // Create a spiral or random cloud layout for items around the cluster center
                // Simple approach: Spheres distributed randomly within a radius
                return (
                    <group key={cluster.id} position={cluster.position}>
                        {/* Cluster Label */}
                        <Text
                            position={[0, 4, 0]}
                            fontSize={1.5}
                            color="#ffffff"
                            anchorX="center"
                            anchorY="middle"
                            outlineWidth={0.1}
                            outlineColor="#000000"
                        >
                            {cluster.title}
                        </Text>

                        {clusterItems.map((item, idx) => {
                            // Deterministic random position based on index
                            const radius = 2 + (idx * 0.5); // Spread out as more items
                            const phi = Math.acos(-1 + (2 * idx) / clusterItems.length);
                            const theta = Math.sqrt(clusterItems.length * Math.PI) * phi;

                            const x = radius * Math.cos(theta) * Math.sin(phi);
                            const y = radius * Math.sin(theta) * Math.sin(phi);
                            const z = radius * Math.cos(phi);

                            return (
                                <MemorySphere
                                    key={item.id}
                                    item={item}
                                    position={[x, y, z]}
                                    clusterId={cluster.id}
                                />
                            );
                        })}
                    </group>
                );
            })}
        </>
    );
}
