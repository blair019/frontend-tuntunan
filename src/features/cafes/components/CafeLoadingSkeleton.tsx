"use client";

interface CafeLoadingSkeletonProps {
    isInitializing?: boolean;
}

export function CafeLoadingSkeleton({
    isInitializing = false,
}: CafeLoadingSkeletonProps) {
    return (
        <div
            className="space-y-8"
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="mb-4 flex items-center gap-3">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b8ff65] opacity-50 motion-reduce:animate-none" />

                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#b8ff65]" />
                        </span>

                        <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#b8ff65]">
                            {isInitializing
                                ? "Connecting"
                                : "Live discovery"}
                        </span>
                    </div>

                    <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                        {isInitializing
                            ? "Getting things ready."
                            : "Finding your next place."}
                    </h2>

                    <p className="mt-3 max-w-lg text-sm leading-6 text-white/40">
                        {isInitializing
                            ? "Our discovery service is starting up. Your results will appear automatically once everything is ready."
                            : "We're exploring the area and finding cafés near your selected location."}
                    </p>
                </div>

                <div
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10"
                >
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-[#b8ff65] motion-reduce:animate-none" />
                </div>
            </div>

            <div
                aria-hidden="true"
                className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            >
                {Array.from(
                    { length: 6 },
                    (_, index) => (
                        <div
                            key={index}
                            className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0d0d0d]"
                        >
                            <div className="animate-pulse motion-reduce:animate-none">
                                <div className="relative aspect-[16/10] bg-white/[0.04]">
                                    <div className="absolute left-5 top-5 h-7 w-24 rounded-full bg-white/[0.07]" />

                                    <div className="absolute right-5 top-5 h-7 w-16 rounded-full bg-white/[0.07]" />
                                </div>

                                <div className="space-y-5 p-6">
                                    <div className="space-y-3">
                                        <div className="h-5 w-3/4 rounded-md bg-white/[0.09]" />

                                        <div className="h-3 w-1/2 rounded-md bg-white/[0.05]" />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="h-3 w-full rounded-md bg-white/[0.04]" />

                                        <div className="h-3 w-4/5 rounded-md bg-white/[0.04]" />
                                    </div>

                                    <div className="flex gap-2">
                                        <div className="h-6 w-16 rounded-full bg-white/[0.05]" />

                                        <div className="h-6 w-20 rounded-full bg-white/[0.05]" />

                                        <div className="h-6 w-14 rounded-full bg-white/[0.05]" />
                                    </div>

                                    <div className="border-t border-white/[0.06] pt-5">
                                        <div className="h-10 w-full rounded-full bg-white/[0.06]" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}
