import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { languageOptions, modeStyles } from '../../data/layoutData';
import type { HandleResetProps } from '../../types/theme';
import { useClickOutside } from '../reusable/ClickOutside';
import { showToast } from '../reusable/Toasters';

type Props = { variante?: 'flutuante' | 'navbar' };

// Botão de opção (tema ou idioma): gradiente quando está escolhido
function Opcao({ ativo, gradiente, icon, label, largura, onClick }: {
    ativo: boolean;
    gradiente: string;
    icon: string;
    label: string;
    largura: string;
    onClick: () => void;
}) {
    return (
        <div className={`flex flex-col ${largura} justify-center`}>
            <button
                onClick={onClick}
                className={`w-full py-3 rounded-[14px] cursor-pointer transition-all duration-200 ${
                    ativo
                        ? `bg-linear-to-r ${gradiente} shadow-md`
                        : 'bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600'
                }`}
            >
                <i className={`${icon} text-[28px] ${ativo ? 'text-white' : 'text-gray-700 dark:text-gray-200'}`}></i>
            </button>
            <p className="text-[12px] mt-1 text-center font-medium text-gray-700 dark:text-gray-300">{label}</p>
        </div>
    );
}

export default function SettingsButton({ variante = 'flutuante' }: Props) {
    const {
        theme, setTheme,
        language, setLanguage,
        savedTheme, setSavedTheme,
        savedLanguage, setSavedLanguage,
        t,
    } = useTheme();

    const [showConfig, setShowConfig] = useState(false);
    const configRef = useRef<HTMLDivElement>(null); // envolve o botão e o painel

    // Repõe as escolhas guardadas
    const handleReset = (method: HandleResetProps['method']) => {
        setLanguage(savedLanguage);
        setTheme(savedTheme);

        // Só mostra a mensagem no botão de repor, não no cancelar
        if (method !== 'cancel') {
            showToast('info', t('themeSettings.settingsReset'), savedTheme);
        }
    };

    // Fechar o painel sem aplicar = cancelar
    const closePanel = () => {
        handleReset('cancel');
        setShowConfig(false);
    };

    // Clicar fora ou Esc fecha o painel (e descarta as alterações não aplicadas)
    useClickOutside(configRef, (open) => { if (!open && showConfig) closePanel(); });
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && showConfig) closePanel(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    });

    // Aplica as alterações
    const handleSavedChanges = () => {
        setSavedTheme(theme);
        setSavedLanguage(language);
        setShowConfig(false);
        showToast('success', t('themeSettings.changesSaved'), theme);
    };

    const alternar = () => (showConfig ? closePanel() : setShowConfig(true));

    return (
        <div ref={configRef}>
            {variante === 'navbar' ? (
                // Ícone na navbar, ao lado do sino
                <button
                    onClick={alternar}
                    aria-label={t('themeSettings.title')}
                    title={t('themeSettings.title')}
                    className="p-1 text-slate-800 hover:text-brand cursor-pointer transition-colors dark:text-gray-200 dark:hover:text-brand-dark"
                >
                    <i className="ri-settings-3-line text-2xl"></i>
                </button>
            ) : (
                // Separador flutuante (login)
                <button
                    onClick={alternar}
                    aria-label={t('themeSettings.title')}
                    className="fixed right-0 top-50 z-25 flex items-center justify-center w-12 h-10 pr-2 bg-brand text-white rounded-l-lg shadow-lg hover:w-14 hover:bg-brand-light hover:shadow-xl cursor-pointer transition-all duration-300 ease-in-out dark:bg-brand-dark dark:hover:bg-brand-dark-hover"
                >
                    <i className="ri-settings-3-line text-xl"></i>
                </button>
            )}

            {showConfig && (
                <div className="fixed z-50 right-0 top-0 w-100 max-w-full h-full flex flex-col py-7 px-5 bg-linear-to-b from-gray-100 to-gray-200 shadow-xl overflow-y-auto dark:from-gray-800 dark:to-gray-900">
                    {/* Cabeçalho */}
                    <div className="flex items-center justify-between border-b-2 border-gray-300 pb-2 -mx-5 px-5 dark:border-gray-700">
                        <div className="flex flex-col">
                            <h2 className="text-[18px] font-semibold text-gray-800 dark:text-white">{t('themeSettings.title')}</h2>
                            <p className="text-[12px] text-gray-600 dark:text-gray-400">{t('themeSettings.subtitle')}</p>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handleReset('reset')}
                                aria-label={t('themeSettings.settingsReset')}
                                className="cursor-pointer text-gray-700 hover:text-blue-600 transition-colors dark:text-gray-300 dark:hover:text-blue-400"
                            >
                                <i className="ri-refresh-line text-[23px]"></i>
                            </button>
                            <button
                                onClick={closePanel}
                                aria-label={t('themeSettings.cancel')}
                                className="cursor-pointer text-gray-700 hover:text-red-600 transition-colors dark:text-gray-300 dark:hover:text-red-400"
                            >
                                <i className="ri-close-line text-[30px]"></i>
                            </button>
                        </div>
                    </div>

                    {/* Tema */}
                    <div id="themeStyles" className="flex flex-col mt-5">
                        <div className="flex items-center justify-center bg-linear-to-r from-blue-500 to-blue-600 rounded-md h-8 p-2 w-fit text-[13px] text-white font-medium shadow-sm dark:from-blue-700 dark:to-blue-800">
                            <h2>{t('themeSettings.theming')}</h2>
                        </div>
                        <div className="flex items-center justify-between w-full mt-5">
                            <h2 className="text-[16px] font-semibold text-gray-800 dark:text-white">{t('themeSettings.styleMode')}</h2>
                            <i className="ri-user-settings-line text-[14px] text-purple-600 dark:text-purple-300"></i>
                        </div>
                        <div className="flex justify-between gap-3 mt-3 w-full">
                            {modeStyles.map((mode) => (
                                <Opcao
                                    key={mode.id}
                                    ativo={theme === mode.type}
                                    gradiente={mode.activeGradient}
                                    icon={mode.icon}
                                    label={t(`themeSettings.modes.${mode.id}`)}
                                    largura="w-1/3"
                                    onClick={() => setTheme(mode.type)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Idioma */}
                    <div id="languageSettings" className="flex flex-col mt-8">
                        <div className="flex items-center justify-center bg-linear-to-r from-green-500 to-green-600 rounded-md h-8 p-2 w-fit text-[13px] text-white font-medium shadow-sm dark:from-green-700 dark:to-green-800">
                            <h2>{t('themeSettings.language')}</h2>
                        </div>
                        <h2 className="text-[16px] font-semibold mt-5 text-gray-800 dark:text-white">{t('themeSettings.chooseLanguage')}</h2>
                        <div className="flex justify-between gap-3 mt-3 w-full">
                            {languageOptions.map((option) => (
                                <Opcao
                                    key={option.id}
                                    ativo={language === option.type}
                                    gradiente={option.activeGradient}
                                    icon={option.icon}
                                    label={t(`themeSettings.languages.${option.id}`)}
                                    largura="w-1/2"
                                    onClick={() => setLanguage(option.type)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Cancelar / aplicar */}
                    <div id="btns" className="flex flex-col mt-10 mb-5">
                        <div className="border-t border-gray-300 dark:border-gray-700 pt-6 pb-2 -mx-5 px-5">
                            <div className="flex items-center justify-between gap-4">
                                <button
                                    onClick={closePanel}
                                    className="flex-1 py-2 px-3 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center cursor-pointer dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                >
                                    <i className="ri-close-circle-line mr-1.5 text-base"></i>
                                    {t('themeSettings.cancel')}
                                </button>
                                <button
                                    onClick={handleSavedChanges}
                                    className="flex-1 py-2 px-3 bg-linear-to-r from-brand to-brand-light hover:from-brand-hover hover:to-brand text-white text-sm font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center cursor-pointer dark:from-brand-dark dark:to-brand-light dark:hover:from-brand-dark-hover dark:hover:to-brand-dark"
                                >
                                    <i className="ri-check-line mr-1.5 text-base"></i>
                                    {t('themeSettings.applyChanges')}
                                </button>
                            </div>
                            <p className="text-center text-xs text-gray-500 mt-4 dark:text-gray-400">
                                {t('themeSettings.sessionNote')}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}