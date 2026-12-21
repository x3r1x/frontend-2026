import {useEffect, useRef, useCallback, useState} from 'react';
import {savePresentation} from '../services/presentation.js';
import type {Presentation} from '../schemas/presentation.js';
import {useAppDispatch} from './useAppDispatch.js';
import {setToast} from '../store/slices/uiSlice.js';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timer = useRef<number | undefined>(undefined);
    const previousId = useRef<string | undefined>(undefined);
    const saving = useRef<Presentation | null>(null);

    const triggerSave = useCallback(async () => {
        if (!presentation || saving.current === presentation) return;

        clearTimeout(timer.current);
        saving.current = presentation;
        setStatus('saving');

        try {
            await savePresentation(presentation);
            if (saving.current !== presentation) {
                return
            }

            setStatus('saved');
            dispatch(setToast({message: 'Presentaion saved!', type: 'success'}));
        } catch {
            if (saving.current !== presentation) {
                return
            }

            setStatus('error');
            dispatch(setToast({message: 'Could not save presentation!', type: 'error'}));
        } finally {
            if (saving.current === presentation) {
                saving.current = null
            }
        }
    }, [dispatch, presentation]);

    useEffect(() => {
        if (presentation && previousId.current === presentation.id) {
            setStatus('idle');
            timer.current = window.setTimeout(triggerSave, 2000);
        }
        previousId.current = presentation?.id;

        return () => {
            saving.current = null;
            clearTimeout(timer.current);
        };

    }, [presentation, triggerSave]);

    return {status, triggerSave};
}

export default useAutoSave;
