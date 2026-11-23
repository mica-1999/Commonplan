import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

// Página provisória: mostra quem tem sessão e permite sair.
// Vai ser substituída pela lista de projetos (RF-PR-05.1).
export default function Projetos() {
    const navigate = useNavigate();
    const { t } = useTheme();
    const { utilizador, logout } = useAuth();

    const sair = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <header className="flex items-center justify-between px-8 py-5 bg-white dark:bg-gray-800 shadow-sm">
                <div className="flex items-center">
                    <i className="ri-building-2-line text-2xl text-brand dark:text-brand-dark mr-2"></i>
                    <span className="text-gray-800 text-2xl font-bold dark:text-white">Common</span>
                    <span className="text-brand text-2xl font-bold ml-0.5 dark:text-brand-dark">Plan</span>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-medium text-gray-800 dark:text-white">{utilizador?.nome}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{t(`papeis.${utilizador?.papel}`)}</p>
                    </div>
                    <button
                        onClick={sair}
                        className="flex items-center gap-1 px-3 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:border-brand hover:text-brand dark:border-gray-600 dark:text-gray-300 dark:hover:border-brand-dark dark:hover:text-brand-dark transition-colors cursor-pointer"
                    >
                        <i className="ri-logout-box-r-line"></i>
                        {t('projetos.logout')}
                    </button>
                </div>
            </header>

            <main className="p-8">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">{t('projetos.title')}</h1>
                <div className="flex flex-col items-center justify-center py-20 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400">
                    <i className="ri-folder-open-line text-5xl mb-3"></i>
                    <p>{t('projetos.empty')}</p>
                </div>
            </main>
        </div>
    );
}
