"use client";

import { useEffect } from "react";

const BACKEND_URL =
  "https://backend-tuntunan.onrender.com";

let initializationRequest: Promise<void> | null = null;

async function initializeBackend(): Promise<void> {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 90000);

    try {
      const response = await fetch(`${BACKEND_URL}/health`, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.ok) {
        const data = await response.json();

        if (data.status === "healthy") {
          return;
        }
      }
    } catch {
      // The backend may still be starting.
    } finally {
      clearTimeout(timeout);
    }

    if (attempt < maxAttempts) {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, 3000 * attempt)
      );
    }
  }

  throw new Error("Backend is temporarily unavailable.");
}

export function ensureBackendReady(): Promise<void> {
  if (!initializationRequest) {
    initializationRequest = initializeBackend().finally(() => {
      initializationRequest = null;
    });
  }

  return initializationRequest;
}

export default function BackendInitializer() {
  useEffect(() => {
    ensureBackendReady().catch((error) => {
      console.warn("[Tuntunan]", error.message);
    });
  }, []);

  return null;
}
