import {useEffect, useRef, useCallback, useState} from 'react';
import {savePresentation} from '../services/presentation.js';
import type {Presentation} from '../schemas/presentation.js';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timerRef = useRef<number | null>(null);
    const prevPresentationRef = useRef<string | null>(null);

    useEffect(() => {
        if (!presentation) {
          prevPresentationRef.current = null;
          return;
        }

        const current = JSON.stringify(presentation);
        const previous = prevPresentationRef.current;
        prevPresentationRef.current = current;

        if (previous === null || current === previous) {
            return
        }

        setStatus('saving');

        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(async () => {
            try {
                await savePresentation(presentation);
                setStatus('saved');
            } catch {
                setStatus('error');
            }
        }, 2000);

        return () => {
            if (timerRef.current) {
              clearTimeout(timerRef.current);
            }
        };
    }, [presentation]);

    const triggerSave = useCallback(() => {
        if (!presentation) {
          return;
        }

        setStatus('saving');
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(async () => {
            try {
                await savePresentation(presentation);
                setStatus('saved');
            } catch {
                setStatus('error');
            }
        }, 500);

        return () => {
            if (timerRef.current) {
              clearTimeout(timerRef.current);
            }
        };
    }, [presentation]);

    return {status, triggerSave};
}

export default useAutoSave;
