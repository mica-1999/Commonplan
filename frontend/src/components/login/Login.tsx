import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { DEMO_PASSWORD, demoAccounts, loginFeatures } from '../../data/loginData';
import { showToast } from '../reusable/Toasters';

const inputClass = "w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 shadow-sm focus:ring-2 focus:outline-none focus:ring-brand/40 focus:border-brand dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-brand-dark transition-all duration-200";
const labelClass = "block text-sm font-medium text-slate-600 dark:text-gray-300";

export default function Login() {
    const navigate = useNavigate();
    const { t, savedTheme } = useTheme();
    const { utilizador, login } = useAuth();

    const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Já tem sessão? Vai direto para os projetos
    if (utilizador) {
        return <Navigate to="/projetos" replace />;
    }

    // Faz o login e trata do resultado
    const entrar = async (email: string, password: string, rememberMe: boolean) => {
        setIsLoading(true);
        const result = await login(email, password, rememberMe);
        setIsLoading(false);

        if (result.ok) {
            showToast('success', t('login.success'), savedTheme);
            navigate('/projetos');
        } else if (result.error === 'invalid') {
            showToast('error', t('login.invalidCredentials'), savedTheme);
        } else {
            showToast('error', t('login.error'), savedTheme);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            showToast('error', t('login.emptyFields'), savedTheme);
            return;
        }
        await entrar(form.email, form.password, form.rememberMe);
    };

    return (
        <div className="w-screen h-screen flex justify-center items-center bg-slate-100 dark:bg-gray-900">
            <div id="layoutBox" className="flex w-full h-full bg-slate-50 dark:bg-gray-800 shadow-lg overflow-hidden">

                {/* ---------- Lado esquerdo: formulário ---------- */}
                <div id="leftSide" className="w-full xl:w-[50%] h-full flex flex-col overflow-y-auto [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden!">
                    {/* Logo */}
                    <div className="w-full flex items-center px-10 py-6">
                        <Link to="/" className="flex items-center">
                            <i className="ri-building-2-line text-[2rem] text-brand dark:text-brand-dark mr-2"></i>
                            <span className="text-slate-800 text-[2rem] font-bold tracking-wide dark:text-white">Common</span>
                            <span className="text-brand text-[2rem] font-bold ml-0.5 dark:text-brand-dark">Plan</span>
                        </Link>
                    </div>

                    <div id="loginForm" className="w-full max-w-md mx-auto grow flex flex-col px-6 sm:px-0 pb-10 mt-7">
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            {/* Título */}
                            <div className="flex flex-col mb-6 items-center text-center">
                                <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{t('login.welcomeBack')}</h1>
                                <p className="text-slate-500 dark:text-gray-300">{t('login.enterDetails')}</p>
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <label htmlFor="email" className={labelClass}>{t('login.email')}</label>
                                <input
                                    type="email"
                                    id="email"
                                    autoComplete="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder={t('login.emailPlaceholder')}
                                    className={inputClass}
                                />
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <label htmlFor="password" className={labelClass}>{t('login.password')}</label>
                                <div className="relative">
                                    <input
                                        type={isPasswordVisible ? 'text' : 'password'}
                                        id="password"
                                        autoComplete="current-password"
                                        value={form.password}
                                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        placeholder={t('login.passwordPlaceholder')}
                                        className={inputClass}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                        aria-label={t('login.password')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors cursor-pointer"
                                    >
                                        <i className={`ri-${isPasswordVisible ? 'eye-off' : 'eye'}-line text-lg`}></i>
                                    </button>
                                </div>
                            </div>

                            {/* Lembrar-me */}
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="rememberMe"
                                    checked={form.rememberMe}
                                    onChange={() => setForm({ ...form, rememberMe: !form.rememberMe })}
                                    className="h-4 w-4 accent-brand dark:accent-brand-dark cursor-pointer"
                                />
                                <label htmlFor="rememberMe" className="ml-2 block text-sm text-slate-600 dark:text-gray-300 cursor-pointer">
                                    {t('login.rememberMe')}
                                </label>
                            </div>

                            {/* Entrar */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-linear-to-r from-brand to-brand-light hover:from-brand-hover hover:to-brand text-white py-3 px-4 rounded-lg font-medium shadow-md shadow-brand/20 transition-all duration-300 hover:shadow-lg dark:from-brand-dark dark:to-brand-dark dark:hover:from-brand-dark-hover dark:hover:to-brand-dark-hover focus:outline-none focus:ring-2 focus:ring-brand/50 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {isLoading ? (
                                    <>
                                        <span className="inline-block w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                        {t('login.signingIn')}
                                    </>
                                ) : (
                                    t('login.signIn')
                                )}
                            </button>

                            {/* ---------- Contas de demonstração ---------- */}
                            <div className="w-full flex items-center justify-center mt-6 gap-3">
                                <div className="h-px bg-slate-200 dark:bg-gray-600 grow"></div>
                                <p className="text-slate-400 dark:text-gray-400 text-sm whitespace-nowrap">{t('login.demoAs')}</p>
                                <div className="h-px bg-slate-200 dark:bg-gray-600 grow"></div>
                            </div>

                            <div id="demoBtns" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {demoAccounts.map((conta) => (
                                    <button
                                        key={conta.email}
                                        type="button"
                                        disabled={isLoading}
                                        onClick={() => entrar(conta.email, DEMO_PASSWORD, false)}
                                        className="flex items-center justify-center gap-1.5 h-10 px-2 rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm hover:border-brand hover:text-brand hover:bg-blue-50 hover:shadow-md dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:border-brand-dark dark:hover:text-brand-dark transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        <i className={`${conta.icon} text-base`}></i>
                                        <span className="text-xs font-medium truncate">{t(conta.labelKey)}</span>
                                    </button>
                                ))}
                            </div>
                        </form>
                    </div>
                </div>

                {/* ---------- Lado direito: apresentação (só em ecrãs grandes) ---------- */}
                <div id="rightSide" className="hidden xl:flex xl:w-[50%] h-full relative overflow-hidden">
                    <div className="relative w-full h-full bg-linear-to-br from-[#4F7FE0] via-[#6E9BF2] to-[#A5C4FA] dark:from-[#1E3A8A] dark:via-brand dark:to-brand-dark flex items-center justify-center">

                        {/* Formas animadas de fundo */}
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full animate-pulse"></div>
                            <div className="absolute top-1/4 -left-16 w-60 h-60 bg-white/10 rounded-full animate-bounce [animation-duration:3s]"></div>
                            <div className="absolute bottom-20 right-1/4 w-40 h-40 bg-white/10 rounded-full animate-pulse [animation-delay:1s]"></div>
                        </div>

                        {/* Conteúdo */}
                        <div className="relative z-10 text-center text-white px-8 max-w-md">
                            <div className="mb-8">
                                <i className="ri-layout-masonry-line text-8xl mb-6 opacity-90"></i>
                            </div>

                            <h2 className="text-3xl font-bold mb-4 leading-tight">{t('login.rightSide.title')}</h2>
                            <p className="text-lg opacity-90 mb-8 leading-relaxed">{t('login.rightSide.subtitle')}</p>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {loginFeatures.map((f) => (
                                    <div key={f.key} className="bg-white/20 backdrop-blur-sm rounded-lg p-4 shadow-sm dark:bg-white/10">
                                        <i className={`${f.icon} text-2xl mb-2`}></i>
                                        <p className="font-medium">{t(f.key)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Grelha de pontos */}
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-size-[30px_30px]"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}