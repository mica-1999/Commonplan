import Navbar from '../components/reusable/Navbar';
import ProjetosSection from '../components/projetos/ProjetosSection';

export default function Projetos() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900">
            <Navbar />
            <ProjetosSection />
        </div>
    );
}