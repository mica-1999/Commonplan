import { createContext, useContext, useEffect, useState } from 'react';
import type { AuthContextType, Utilizador } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [utilizador, setUtilizador] = useState<Utilizador | null>(null);
    const [aCarregar, setACarregar] = useState(true);

    // Ao abrir o site, verifica se já existe sessão (cookie)
    useEffect(() => {
        fetch('/api/auth/me')
            .then((res) => (res.ok ? res.json() : null))
            .then((dados) => setUtilizador(dados))
            .catch(() => setUtilizador(null))
            .finally(() => setACarregar(false));
    }, []);

    const login: AuthContextType['login'] = async (email, password, rememberMe) => {
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, rememberMe }),
            });

            if (!res.ok) {
                return { ok: false, error: res.status === 401 ? 'invalid' : 'error' };
            }

            setUtilizador(await res.json());
            return { ok: true };
        } catch {
            return { ok: false, error: 'error' };
        }
    };

    const logout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
        setUtilizador(null);
    };

    return (
        <AuthContext.Provider value={{ utilizador, aCarregar, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// Hook para usar em qualquer componente: const { utilizador, logout } = useAuth()
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth tem de ser usado dentro de um AuthProvider');
    }
    return context;
}
