import type pt from './pt';

// Tipada a partir do pt.ts: se faltar uma chave aqui, o TypeScript dá erro
const translations: typeof pt = {
    app: {
        subtitle: "Collaborative space planning and validation system",
    },
    login: {
        welcomeBack: "Welcome back",
        enterDetails: "Enter your details to sign in",
        email: "Email",
        emailPlaceholder: "name@company.com",
        password: "Password",
        passwordPlaceholder: "Enter your password",
        rememberMe: "Remember me",
        signIn: "Sign in",
        signingIn: "Signing in...",
        demoAs: "Sign in as (demo)",
        emptyFields: "Please fill in email and password",
        invalidCredentials: "Incorrect email or password",
        error: "Could not reach the server",
        success: "Signed in successfully!",
        rightSide: {
            title: "Plan spaces together",
            subtitle: "Each specialty on its own layer, with conflicts detected before construction.",
            feature1: "Layers per specialty",
            feature2: "Collision detection",
            feature3: "Client notes",
            feature4: "Validated snapshots",
        },
    },
    papeis: {
        gestor: "Manager",
        projetista: "Designer",
        tecnico: "Technician",
        cliente: "Client",
        Administrador: "Administrator",
        GestorDeProjeto: "Project Manager",
        Projetista: "Designer",
        TecnicoDeEspecialidade: "Specialty Technician",
        ResponsavelPeloEspaco: "Space Owner",
    },
    projetos: {
        title: "Projects",
        empty: "No projects yet",
        logout: "Sign out",
    },
    themeSettings: {
        title: "Settings",
        subtitle: "Customize your experience",
        theming: "Theme",
        language: "Language",
        styleMode: "Style Mode",
        chooseLanguage: "Choose Language",
        changesSaved: "Settings saved successfully!",
        settingsReset: "Settings reset",
        cancel: "Cancel",
        applyChanges: "Apply Changes",
        sessionNote: "Settings are saved in this browser",
        modes: {
            light: "Light",
            dark: "Dark",
            auto: "Auto",
        },
        languages: {
            portuguese: "Portuguese",
            english: "English",
        },
    },
};

export default translations;
