import {useEffect, useRef, useCallback, useState} from 'react';
import {useSelector} from 'react-redux';
import type {RootState} from '../store';
import {savePresentationAsync} from '../store/slices/serverSlice.js';
import type {Presentation} from '../schemas/presentation.js';
import {useAppDispatch} from './useAppDispatch.js';
import {setToast} from '../store/slices/uiSlice.js';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function getSaveStatus(
    serverStatus: RootState['server']['status'],
    presentation: Presentation | null,
    saved: Presentation | null,
    failed: Presentation | null,
): SaveStatus {
    if (serverStatus === 'saving') {
        return 'saving';
    }

    switch (presentation) {
        case saved:
            return 'saved';
        case failed:
            return 'error';
        default:
            return 'idle';
    }
}

function useServerSync(presentation: Presentation | null) {
    const dispatch = useAppDispatch();
    const serverStatus = useSelector((state: RootState) => state.server.status);
    const timerRef = useRef<number | undefined>(undefined);
    const saved = useSelector((state: RootState) => state.server.saved);
    const [failed, setFailed] = useState<Presentation | null>(null);

    const status = getSaveStatus(serverStatus, presentation, saved, failed);

    const triggerSave = useCallback(async () => {
        if (!presentation || status === 'saving' || status === 'saved') {
            return
        }

        clearTimeout(timerRef.current);

        try {
            await dispatch(savePresentationAsync(presentation)).unwrap();
            setFailed(null);
            dispatch(setToast({message: 'Presentation saved!', type: 'success'}));
        } catch {
            setFailed(presentation);
            dispatch(setToast({message: 'Could not save presentation!', type: 'error'}));
        }
    }, [presentation, dispatch, status]);

    useEffect(() => {
        if (status !== 'idle') {
            return
        }

        timerRef.current = window.setTimeout(triggerSave, 2000);
        return () => clearTimeout(timerRef.current);
    }, [status, triggerSave]);

    return {status, triggerSave};
}

export default useServerSync;
