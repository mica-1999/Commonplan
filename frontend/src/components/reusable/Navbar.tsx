import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { navbarLinks } from '../../data/layoutData';

// "Gestor Demo" -> "GD"
function iniciais(nome?: string) {
    if (!nome) return '';
    const partes = nome.trim().split(/\s+/);
    return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

export default function Navbar() {
    const navigate = useNavigate();
    const { t } = useTheme();
    const { utilizador, logout } = useAuth();

    const sair = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header className="h-[88px] flex items-center justify-between px-8 bg-white border-b border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            {/* Logo + links */}
            <div className="flex items-center gap-16">
                <div className="flex items-center">
                    <i className="ri-building-2-line text-3xl text-brand dark:text-brand-dark mr-2"></i>
                    <span className="text-slate-800 text-3xl font-bold dark:text-white">Common</span>
                    <span className="text-brand text-3xl font-bold ml-0.5 dark:text-brand-dark">Plan</span>
                </div>

                <nav className="flex items-center gap-6">
                    {navbarLinks
                        .filter((link) => !link.papeis || (utilizador && link.papeis.includes(utilizador.papel)))
                        .map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                `flex items-center gap-2 h-[51px] px-3 rounded-lg text-base transition-colors ${
                                    isActive
                                        ? 'bg-blue-50 text-brand dark:bg-brand-dark/15 dark:text-brand-dark'
                                        : 'text-slate-900 hover:bg-slate-50 dark:text-gray-200 dark:hover:bg-gray-700'
                                }`
                            }
                        >
                            <i className={`${link.icon} text-lg`}></i>
                            <span className="hidden md:inline">
                                {link.id === 'projetos' && utilizador?.papel === 'ResponsavelPeloEspaco' ? t('cliente.title') : t(link.label)}
                            </span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Notificações + utilizador + sair */}
            <div className="flex items-center gap-4">
                <button
                    className="relative p-1 text-slate-800 hover:text-brand dark:text-gray-200 dark:hover:text-brand-dark cursor-pointer"
                    aria-label={t('navbar.notificacoes')}
                >
                    <i className="ri-notification-3-line text-2xl"></i>
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"></span>
                </button>

                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center bg-blue-50 text-brand font-semibold dark:bg-brand-dark/15 dark:text-brand-dark">
                        {iniciais(utilizador?.nome)}
                    </div>
                    <div className="hidden lg:block">
                        <p className="text-base font-medium text-slate-900 dark:text-white">{utilizador?.nome}</p>
                        <p className="text-[13px] text-slate-400">{t(`papeis.${utilizador?.papel}`)}</p>
                    </div>
                </div>

                <button
                    onClick={sair}
                    className="flex items-center gap-2 h-[51px] px-6 ml-2 rounded-lg border border-slate-200 text-base text-slate-900 hover:border-brand hover:text-brand dark:border-gray-600 dark:text-gray-200 dark:hover:border-brand-dark dark:hover:text-brand-dark transition-colors cursor-pointer"
                >
                    <i className="ri-logout-box-r-line"></i>
                    {t('navbar.sair')}
                </button>
            </div>
        </header>
    );
}