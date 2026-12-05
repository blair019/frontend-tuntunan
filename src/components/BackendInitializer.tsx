"use client";

import { useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 90000;
const READY_CACHE_MS = 60000;

let initializationRequest: Promise<void> | null = null;
let lastReadyAt = 0;

async function initializeBackend(): Promise<void> {
    if (!API_URL) {
        throw new Error(
            "NEXT_PUBLIC_API_URL environment variable is not configured."
        );
    }

    for (
        let attempt = 1;
        attempt <= MAX_ATTEMPTS;
        attempt++
    ) {
        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, REQUEST_TIMEOUT_MS);

        try {
            const response = await fetch(
                `${API_URL}/health`,
                {
                    method: "GET",
                    cache: "no-store",
                    signal: controller.signal,
                }
            );

            if (response.ok) {
                const data = await response.json();

                if (data.status === "healthy") {
                    lastReadyAt = Date.now();
                    return;
                }
            }
        } catch {
            // Backend may still be starting.
        } finally {
            clearTimeout(timeout);
        }

        if (attempt < MAX_ATTEMPTS) {
            await new Promise<void>((resolve) =>
                setTimeout(resolve, 3000 * attempt)
            );
        }
    }

    throw new Error(
        "Tuntunan is temporarily unavailable. Please try again."
    );
}

export function ensureBackendReady(
    signal?: AbortSignal
): Promise<void> {
    if (signal?.aborted) {
        return Promise.reject(
            new DOMException("Request aborted", "AbortError")
        );
    }

    if (Date.now() - lastReadyAt < READY_CACHE_MS) {
        return Promise.resolve();
    }

    if (!initializationRequest) {
        initializationRequest = initializeBackend().finally(
            () => {
                initializationRequest = null;
            }
        );
    }

    const pendingRequest = initializationRequest;

    if (!signal) {
        return pendingRequest;
    }

    return new Promise<void>((resolve, reject) => {
        const handleAbort = () => {
            signal.removeEventListener(
                "abort",
                handleAbort
            );

            reject(
                new DOMException(
                    "Request aborted",
                    "AbortError"
                )
            );
        };

        signal.addEventListener(
            "abort",
            handleAbort,
            { once: true }
        );

        pendingRequest.then(
            () => {
                signal.removeEventListener(
                    "abort",
                    handleAbort
                );

                resolve();
            },
            (error) => {
                signal.removeEventListener(
                    "abort",
                    handleAbort
                );

                reject(error);
            }
        );
    });
}

export default function BackendInitializer() {
    useEffect(() => {
        ensureBackendReady().catch((error) => {
            console.warn(
                "[Tuntunan] Backend initialization:",
                error
            );
        });
    }, []);

    return null;
}
