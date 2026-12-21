import {createSlice, type PayloadAction} from '@reduxjs/toolkit';

interface ToastMessage {
    message: string;
    type: 'success' | 'error' | 'info';
}

const uiSlice = createSlice({
    name: 'ui',
    initialState: {toast: null, toastId: 0},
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
