import {createAsyncThunk, createSlice, isAnyOf} from '@reduxjs/toolkit';
import {getPresentations, getPresentation, savePresentation, deletePresentation} from '../../services/presentation.js';
import type {Presentation} from '../../schemas/presentation.js';

export const fetchPresentations = createAsyncThunk(
    'server/fetchPresentations',
    async () => await getPresentations()
);

export const fetchPresentation = createAsyncThunk(
    'server/fetchPresentation',
    async (id: string) => await getPresentation(id)
);

export const savePresentationAsync = createAsyncThunk(
    'server/savePresentation',
    async (presentation: Presentation) => await savePresentation(presentation)
);

export const createPresentationAsync = createAsyncThunk(
    'server/createPresentationAsync',
    async (name: string) => await savePresentation({id: '', name, slideCollection: []})
);

export const removePresentationAsync = createAsyncThunk(
    'server/removePresentationAsync',
    async (id: string) => await deletePresentation(id)
);
const requests = [fetchPresentations, fetchPresentation, createPresentationAsync, removePresentationAsync, savePresentationAsync] as const;

interface ServerState {
    saved: Presentation | null;
    status: 'idle' | 'loading' | 'saving' | 'error';
    requestId?: string;
    error: string | null;
}

const initialState: ServerState = {
    saved: null,
    status: 'idle',
    error: null,
};

const serverSlice = createSlice({
    name: 'server',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
            if (state.status === 'error') {
                state.status = 'idle'
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addMatcher(isAnyOf(...requests.map(request => request.pending)), (state, action) => {
                state.requestId = action.meta.requestId

                state.status = savePresentationAsync.pending.match(action)
                    ? 'saving'
                    : 'loading'

                state.error = null;
            })
            .addMatcher(isAnyOf(...requests.map(request => request.fulfilled)), (state, action) => {
                if (state.requestId !== action.meta.requestId) {
                    return
                }

                if (fetchPresentation.fulfilled.match(action)) {
                    state.saved = action.payload
                } else if (savePresentationAsync.fulfilled.match(action)) {
                    state.saved = action.meta.arg.id ? action.meta.arg : {...action.meta.arg, id: action.payload}
                } else if (createPresentationAsync.fulfilled.match(action) ||
                    (removePresentationAsync.fulfilled.match(action) && state.saved?.id === action.meta.arg)) {
                    state.saved = null
                }

                state.status = 'idle'
            })
            .addMatcher(isAnyOf(...requests.map(request => request.rejected)), (state, action) => {
                if (state.requestId !== action.meta.requestId) {
                    return
                }

                state.status = 'error'
                state.error = action.error.message ?? 'Request error'
            });
    },
});
export const {clearError} = serverSlice.actions;
export default serverSlice.reducer;
