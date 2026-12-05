import type {
    Coordinates,
    NearbyCafesResponse,
} from "../types/cafe";

import {
    ensureBackendReady,
} from "@/src/components/BackendInitializer";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
    throw new Error(
        "NEXT_PUBLIC_API_URL environment variable is not configured."
    );
}

interface GetNearbyCafesParams extends Coordinates {
    radius?: number;
}

const MAX_ATTEMPTS = 2;
const REQUEST_TIMEOUT_MS = 60000;

export async function getNearbyCafes({
    latitude,
    longitude,
    radius = 3000,
}: GetNearbyCafesParams): Promise<NearbyCafesResponse> {
    await ensureBackendReady();

    const searchParams = new URLSearchParams({
        lat: latitude.toString(),
        lng: longitude.toString(),
        radius: radius.toString(),
    });

    const url =
        `${API_URL}/api/cafes/nearby?${searchParams.toString()}`;

    for (
        let attempt = 1;
        attempt <= MAX_ATTEMPTS;
        attempt++
    ) {
        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, REQUEST_TIMEOUT_MS);

        let shouldRetry = false;

        try {
            const response = await fetch(url, {
                signal: controller.signal,
            });

            if (response.ok) {
                return await response.json();
            }

            const retryableStatuses = [
                502,
                503,
                504,
            ];

            if (
                retryableStatuses.includes(response.status)
            ) {
                if (attempt === MAX_ATTEMPTS) {
                    throw new Error(
                        "The café discovery service is temporarily unavailable. Please try again."
                    );
                }

                shouldRetry = true;
            } else {
                throw new Error(
                    `Failed to fetch nearby cafes: ${response.status} ${response.statusText}`
                );
            }
        } catch (error) {
            const isTimeout =
                error instanceof DOMException &&
                error.name === "AbortError";

            const isNetworkError =
                error instanceof TypeError;

            if (isTimeout || isNetworkError) {
                if (attempt === MAX_ATTEMPTS) {
                    throw new Error(
                        "Finding nearby cafés is taking longer than expected. Please try again."
                    );
                }

                shouldRetry = true;
            } else {
                throw error;
            }
        } finally {
            clearTimeout(timeout);
        }

        if (shouldRetry) {
            await new Promise<void>((resolve) =>
                setTimeout(resolve, 3000)
            );
        }
    }

    throw new Error(
        "Unable to retrieve nearby cafés."
    );
}
