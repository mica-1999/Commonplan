import Navbar from '../components/reusable/Navbar';
import ProjetosSection from '../components/projetos/ProjetosSection';
import ClienteSection from '../components/cliente/ClienteSection';
import { useAuth } from '../context/AuthContext';

export default function Projetos() {
    const { utilizador } = useAuth();
    const eCliente = utilizador?.papel === 'ResponsavelPeloEspaco';

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
            <Navbar />
            {eCliente ? <ClienteSection /> : <ProjetosSection />}
        </div>
    );
}