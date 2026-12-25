import { useEffect, useState } from "react";
import type { Story } from "./showcase-copy";

export const secondsPerScene = 5;

export function useShowcaseVideo(
    story:
        | Story
        | "work-order"
        | "dashboard-engine"
        | "number-meadow"
        | "orrery"
        | "omniscale"
        | null,
) {
    const [source, setSource] = useState<string>();
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!story) return;
        const request = new AbortController();
        let objectUrl: string | undefined;

        // An object URL supports seeking even when the local server lacks range requests.
        void (async () => {
            try {
                const response = await fetch(`/media/showcase/${story}.mp4`, {
                    signal: request.signal,
                });
                if (!response.ok) throw new Error("Video unavailable");
                const clip = await response.blob();
                if (request.signal.aborted) return;
                objectUrl = URL.createObjectURL(clip);
                setSource(objectUrl);
            } catch {
                if (!request.signal.aborted) setFailed(true);
            }
        })();

        return () => {
            request.abort();
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [story]);

    return { source, failed, setFailed };
}
