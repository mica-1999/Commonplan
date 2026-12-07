import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { getPendentes } from '../../api/projetos';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { navbarLinks } from '../../data/layoutData';
import SettingsButton from '../settings/SettingsButton';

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
    const [pendentes, setPendentes] = useState(0);

    const eCliente = utilizador?.papel === 'ResponsavelPeloEspaco';
    const linksVisiveis = navbarLinks.filter((link) => !link.papeis || (utilizador && link.papeis.includes(utilizador.papel)));

    // Administrador: nº de projetos a aguardar aprovação
    useEffect(() => {
        if (utilizador?.papel !== 'Administrador') return;
        const carregar = () => getPendentes().then(setPendentes).catch(() => {});
        carregar();
        window.addEventListener('pendentes-atualizados', carregar);
        return () => window.removeEventListener('pendentes-atualizados', carregar);
    }, [utilizador?.papel]);

    const sair = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header className="h-22 flex items-center justify-between px-8 bg-white border-b border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            {/* Logo + links */}
            <div className="flex items-center gap-16">
                <div className="flex items-center">
                    <i className="ri-building-2-line text-3xl text-brand dark:text-brand-dark mr-2"></i>
                    <span className="text-slate-800 text-3xl font-bold dark:text-white">Common</span>
                    <span className="text-brand text-3xl font-bold ml-0.5 dark:text-brand-dark">Plan</span>
                </div>

                <nav className="flex items-center gap-6">
                    {linksVisiveis.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                `flex items-center gap-2 h-12.75 px-3 rounded-lg text-base transition-colors ${
                                    isActive
                                        ? 'bg-blue-50 text-brand dark:bg-brand-dark/15 dark:text-brand-dark'
                                        : 'text-slate-900 hover:bg-slate-50 dark:text-gray-200 dark:hover:bg-gray-700'
                                }`
                            }
                        >
                            <i className={`${link.icon} text-lg`}></i>
                            <span className="hidden md:inline">
                                {link.id === 'projetos' && eCliente ? t('cliente.title') : t(link.label)}
                            </span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            {/* Configurações + notificações + utilizador + sair */}
            <div className="flex items-center gap-4">
                <SettingsButton variante="navbar" />

                <button
                    onClick={() => pendentes > 0 && navigate('/projetos')}
                    title={pendentes > 0 ? `${pendentes} ${t('navbar.pendentes')}` : t('navbar.notificacoes')}
                    aria-label={t('navbar.notificacoes')}
                    className="relative p-1 text-slate-800 hover:text-brand dark:text-gray-200 dark:hover:text-brand-dark cursor-pointer"
                >
                    <i className="ri-notification-3-line text-2xl"></i>
                    {pendentes > 0 && (
                        <span className="absolute -top-0.5 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-red-500 text-[10px] font-semibold leading-4.5 text-white text-center">
                            {pendentes}
                        </span>
                    )}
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
                    className="flex items-center gap-2 h-12.75 px-6 ml-2 rounded-lg border border-slate-200 text-base text-slate-900 hover:border-brand hover:text-brand dark:border-gray-600 dark:text-gray-200 dark:hover:border-brand-dark dark:hover:text-brand-dark transition-colors cursor-pointer"
                >
                    <i className="ri-logout-box-r-line"></i>
                    {t('navbar.sair')}
                </button>
            </div>
        </header>
    );
}