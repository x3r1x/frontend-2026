import {useCallback, useEffect} from "react";
import {useSelector} from "react-redux";
import type {RootState} from "../store";
import {redo, undo} from "../store/slices/historySlice.ts";
import {useAppDispatch} from "./useAppDispatch.tsx";
import {setPresentation} from "../store/slices/presentationSlice.ts";

type HistoryUI = {
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
}

function useHistoryUI(clearSelection: () => void): HistoryUI {
    const dispatch = useAppDispatch();

    const history = useSelector((state: RootState) => state.history);

    const domainState = useSelector((state: RootState) => state.presentation.presentation);

    const onUndo = useCallback(() => {
        if (!domainState || !history.canUndo) {
            return;
        }

        const previousPresentation =
            history.past[history.past.length - 1];

        dispatch(undo(domainState));

        dispatch(setPresentation(previousPresentation));
    }, [dispatch, domainState, history])

    const onRedo = useCallback(() => {
        if (!domainState || !history.canRedo) {
            return
        }

        const nextPresentation = history.future[0];

        dispatch(redo(domainState))

        dispatch(setPresentation(nextPresentation))
    }, [dispatch, domainState, history.canRedo, history.future])

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.ctrlKey && event.code === "KeyZ") {
                onUndo()
            }

            if (event.ctrlKey && event.code === "KeyY") {
                onRedo()
            }
        }

        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [onRedo, onUndo])

    return { canUndo: history.canUndo, canRedo: history.canRedo, onUndo, onRedo }
}

export default useHistoryUI