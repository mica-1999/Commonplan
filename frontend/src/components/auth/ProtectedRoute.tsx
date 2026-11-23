import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Envolve as páginas que precisam de login. Sem sessão → vai para /login.
export default function ProtectedRoute() {
    const { utilizador, aCarregar } = useAuth();

    if (aCarregar) {
        return (
            <div className="w-screen h-screen flex items-center justify-center">
                <span className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin dark:border-brand-dark dark:border-t-transparent"></span>
            </div>
        );
    }

    if (!utilizador) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
