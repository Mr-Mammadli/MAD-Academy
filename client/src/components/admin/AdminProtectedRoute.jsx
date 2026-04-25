import { Navigate } from 'react-router-dom';
import { getFromLocalStorage } from '../../utils/storage';

const AdminProtectedRoute = ({ children }) => {
    const loggedInAdmin = getFromLocalStorage('loggedInAdmin');

    if (!loggedInAdmin) {
        // Redirect to admin login if not authenticated
        return <Navigate to="/admin" replace />;
    }

    return children;
};

export default AdminProtectedRoute;
