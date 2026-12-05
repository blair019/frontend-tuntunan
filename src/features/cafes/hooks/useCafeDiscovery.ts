"use client";

import { useRef, useState } from "react";

import { ensureBackendReady } from "@/src/components/BackendInitializer";

import { getNearbyCafes } from "../api/cafes.api";

import {
    getRegisteredCafes,
    type RegisteredCafeApiResponse,
} from "../api/registered-cafes.api";

import type {
    Cafe,
    Coordinates,
} from "../types/cafe";

type DiscoveryPhase =
    | "idle"
    | "initializing"
    | "searching"
    | "success"
    | "error";

interface UseCafeDiscoveryOptions {
    radius: number;

    convertRegisteredCafe: (
        cafe: RegisteredCafeApiResponse,
        center: Coordinates
    ) => Cafe | null;

    mergeCafeSources: (
        osmCafes: Cafe[],
        registeredCafes: Cafe[]
    ) => Cafe[];
}

export function useCafeDiscovery({
    radius,
    convertRegisteredCafe,
    mergeCafeSources,
}: UseCafeDiscoveryOptions) {
    const [cafes, setCafes] = useState<Cafe[]>([]);

    const [phase, setPhase] =
        useState<DiscoveryPhase>("idle");

    const [error, setError] =
        useState<string | null>(null);

    const [warning, setWarning] =
        useState<string | null>(null);

    const requestId = useRef(0);

    const lastCoordinates =
        useRef<Coordinates | null>(null);

    async function discover(
        coordinates: Coordinates
    ) {
        const currentRequest = ++requestId.current;

        lastCoordinates.current = coordinates;

        setError(null);
        setWarning(null);
        setCafes([]);
        setPhase("initializing");

        try {
            await ensureBackendReady();

            if (currentRequest !== requestId.current) {
                return;
            }

            setPhase("searching");

            const [nearbyResult, registeredResult] =
                await Promise.allSettled([
                    getNearbyCafes({
                        ...coordinates,
                        radius,
                    }),

                    getRegisteredCafes(),
                ]);

            if (currentRequest !== requestId.current) {
                return;
            }

            const osmCafes =
                nearbyResult.status === "fulfilled"
                    ? nearbyResult.value.cafes
                    : [];

            const registeredCafes =
                registeredResult.status === "fulfilled"
                    ? registeredResult.value
                        .map((cafe) =>
                            convertRegisteredCafe(
                                cafe,
                                coordinates
                            )
                        )
                        .filter(
                            (cafe): cafe is Cafe =>
                                cafe !== null
                        )
                        .filter(
                            (cafe) =>
                                cafe.distance_meters <= radius
                        )
                    : [];

            const mergedCafes = mergeCafeSources(
                osmCafes,
                registeredCafes
            );

            if (
                nearbyResult.status === "rejected" &&
                mergedCafes.length === 0
            ) {
                throw new Error(
                    "Our café discovery service is temporarily unavailable. Please try again."
                );
            }

            if (nearbyResult.status === "rejected") {
                setWarning(
                    "Showing registered cafés while our map discovery service is temporarily unavailable."
                );
            } else if (
                registeredResult.status === "rejected"
            ) {
                setWarning(
                    "Some registered cafés may be temporarily unavailable."
                );
            }

            setCafes(mergedCafes);
            setPhase("success");

        } catch (error) {
            if (currentRequest !== requestId.current) {
                return;
            }

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to discover nearby cafés."
            );

            setPhase("error");
        }
    }

    async function retry() {
        if (lastCoordinates.current) {
            await discover(lastCoordinates.current);
        }
    }

    const isInitializing =
        phase === "initializing";

    const isLoading =
        phase === "initializing" ||
        phase === "searching";

    const hasSearched =
        phase === "success";

    return {
        cafes,
        phase,
        error,
        warning,
        isInitializing,
        isLoading,
        hasSearched,
        discover,
        retry,
    };
}
