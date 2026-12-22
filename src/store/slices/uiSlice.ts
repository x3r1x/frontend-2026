import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

interface ToastMessage {
    message: string;
    type: 'success' | 'error' | 'info';
}

interface UIState {
    toast: ToastMessage | null;
    toastId: number;
}

const initialState: UIState = {
    toast: null,
    toastId: 0,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        setToast(state, action: PayloadAction<ToastMessage>) {
            state.toast = action.payload;
            state.toastId++;
        },
        clearToast(state) {
            state.toast = null;
        },
    },
});

export const {setToast, clearToast} = uiSlice.actions;
export default uiSlice.reducer;
