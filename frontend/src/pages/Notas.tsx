import { Navigate } from 'react-router-dom';
import Navbar from '../components/reusable/Navbar';
import NotasSection from '../components/notas/NotasSection';
import { useAuth } from '../context/AuthContext';

export default function Notas() {
    const { utilizador } = useAuth();
    if (utilizador?.papel === 'ResponsavelPeloEspaco') return <Navigate to="/projetos" replace />;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
            <Navbar />
            <NotasSection />
        </div>
    );
}