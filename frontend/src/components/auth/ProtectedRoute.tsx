import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Envolve as páginas que precisam de login. Sem sessão → vai para /login.
export default function ProtectedRoute() {
    const { utilizador, aCarregar } = useAuth();

    // Enquanto confirma a sessão: só o fundo (o spinner fica a cargo de cada secção)
    if (aCarregar) {
        return <div className="min-h-screen bg-slate-50 dark:bg-gray-900"></div>;
    }

    if (!utilizador) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
