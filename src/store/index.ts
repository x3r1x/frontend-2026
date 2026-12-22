import serverReducer from "./slices/serverSlice.js";
import uiSlice from "./slices/uiSlice.ts";
import {configureStore, createListenerMiddleware} from "@reduxjs/toolkit";
import presentationSlice, {setPresentation} from "./slices/presentationSlice.ts";
import historySlice, {pushHistory} from "./slices/historySlice.ts";

export type RootState = {
    server: ReturnType<typeof serverReducer>;
    ui: ReturnType<typeof uiSlice>;
    presentation: ReturnType<typeof presentationSlice>;
    history: ReturnType<typeof historySlice>;
}

const historyMiddleware = createListenerMiddleware<RootState>();

historyMiddleware.startListening({
    predicate: action =>
        action.type.startsWith("presentation") &&
        action.type !== setPresentation.type,

    effect: (_, listenerApi) => {
        const previousState = listenerApi.getOriginalState();

        const previousPresentation =
            previousState.presentation.presentation;

        if (previousPresentation) {
            listenerApi.dispatch(
                pushHistory(previousPresentation)
            );
        }
    }
})

export const store = configureStore({
    reducer: {
        server: serverReducer,
        ui: uiSlice,
        presentation: presentationSlice,
        history: historySlice
    },

    middleware: getDefaultMiddleware => getDefaultMiddleware().prepend(historyMiddleware.middleware)
})

export type AppDispatch = typeof store.dispatch;