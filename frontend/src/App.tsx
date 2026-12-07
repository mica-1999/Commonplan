import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify'
import SettingsButton from './components/settings/SettingsButton'
import ProtectedRoute from './components/auth/ProtectedRoute'
import LoginPage from './pages/Login'
import Projetos from './pages/Projetos'
import Editor from './pages/Editor';
import Notas from './pages/Notas';
import Snapshot from './pages/Snapshot';

function App() {
  const { utilizador } = useAuth();
  return (
    <>
      <ToastContainer />
      <Routes>
        {/* Página inicial */}
        <Route path="/login" element={<LoginPage />} />

        {/* Páginas que precisam de login para serem acedidas (faz a verificacao de sessao ativa)*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/projetos" element={<Projetos />} />
          <Route path="/projetos/:id" element={<Editor />} />
          <Route path="/notas" element={<Notas />} />
          <Route path="/snapshots/:id" element={<Snapshot />} />
        </Route>

        {/* Qualquer outro endereço → projetos (ou login, se não houver sessão) */}
        <Route path="*" element={<Navigate to="/projetos" replace />} />
        
      </Routes>
      {!utilizador && <SettingsButton />}
    </>
  )
}

export default App
