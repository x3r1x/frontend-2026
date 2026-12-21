import {useCallback} from "react";
import {useSelector} from "react-redux";
import type {RootState} from "./store";
import {useAppDispatch} from "./utils/useAppDispatch";
import {clearToast} from "./store/slices/uiSlice";
import Toast from "./components/general/toast/Toast";
import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import LoginPage from './views/auth/LoginPage.js';
import RegisterPage from './views/auth/RegisterPage.js';
import PresentationsPage from './pages/PresentationsPage.js';
import EditorPage from './pages/EditorPage.js';
import ViewPage from './pages/ViewPage.js';
import ProtectedRoute from './views/ProtectedRoute.tsx';

function App() {
    const dispatch = useAppDispatch();
    const {toast, toastId} = useSelector((state: RootState) => state.ui);
    const closeToast = useCallback(() => dispatch(clearToast()), [dispatch]);

    return (
        <BrowserRouter>
            {toast && <Toast key={toastId} {...toast} onClose={closeToast}/>}
            <Routes>
                <Route path="/login" element={<LoginPage/>}/>
                <Route path="/register" element={<RegisterPage/>}/>
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <PresentationsPage/>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/editor/:id?"
                    element={
                        <ProtectedRoute>
                            <EditorPage/>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/view/:id"
                    element={
                        <ProtectedRoute>
                            <ViewPage/>
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
