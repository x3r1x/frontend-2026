import {Navigate, useLocation} from 'react-router-dom';
import {isAuthenticated} from '../services/auth.ts';
import * as React from "react";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

function ProtectedRoute({children}: ProtectedRouteProps) {
    const location = useLocation()

    if (!isAuthenticated()) {
        return <Navigate to="/login" state={{from: location}} replace/>
    }

    return <>{children}</>
}

export default ProtectedRoute;
