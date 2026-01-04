'use server';

import { auth } from '@/auth';

export async function listGooglePhotos(pageToken?: string) {
    const session = await auth();
    // @ts-ignore
    const accessToken = session?.accessToken;

    if (!accessToken) {
        throw new Error("Unauthorized: No access token found.");
    }

    const params = new URLSearchParams({
        pageSize: '25',
    });
    if (pageToken) params.append('pageToken', pageToken);

    const response = await fetch(`https://photoslibrary.googleapis.com/v1/mediaItems?${params.toString()}`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to fetch Google Photos: ${response.status} ${text}`);
    }

    const data = await response.json();
    return {
        mediaItems: data.mediaItems || [],
        nextPageToken: data.nextPageToken,
    };
}
