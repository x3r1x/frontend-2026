import {configureStore, createListenerMiddleware} from "@reduxjs/toolkit";
import presentationSlice, {setPresentation} from "./slices/presentationSlice.ts";
import historySlice, {pushHistory} from "./slices/historySlice.ts";

const historyMiddleware = createListenerMiddleware();

historyMiddleware.startListening({
    predicate: action =>
        action.type.startsWith("presentation/") &&
        action.type !== setPresentation.type,

    effect: (_, listenerApi) => {
        const previousState =
            listenerApi.getOriginalState() as RootState;

        const currentState =
            listenerApi.getState() as RootState;

        const previousPresentation =
            previousState.presentation.presentation;

        const currentPresentation =
            currentState.presentation.presentation;

        if (
            previousPresentation &&
            currentPresentation &&
            previousPresentation !== currentPresentation
        ) {
            listenerApi.dispatch(
                pushHistory(previousPresentation)
            );
        }
    }
})

export const store = configureStore({
    reducer: {
        presentation: presentationSlice,
        history: historySlice
    },

    middleware: getDefaultMiddleware => getDefaultMiddleware().prepend(historyMiddleware.middleware)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch;