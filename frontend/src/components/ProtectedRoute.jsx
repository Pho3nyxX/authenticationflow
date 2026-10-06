import { Navigate } from 'react-router';
import { getToken } from '../services/auth.js';

function ProtectedRoute({ children }) {
    const token = getToken();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;