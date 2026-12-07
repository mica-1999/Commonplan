import { Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useAuth } from './context/AuthContext';
import SettingsButton from './components/settings/SettingsButton';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LoginPage from './pages/Login';
import Projetos from './pages/Projetos';
import Editor from './pages/Editor';
import Notas from './pages/Notas';
import Snapshot from './pages/Snapshot';

function App() {
  const { utilizador } = useAuth();

  return (
    <>
      <ToastContainer />
      <Routes>
        {/* Página de entrada */}
        <Route path="/login" element={<LoginPage />} />

        {/* Páginas que precisam de sessão iniciada */}
        <Route element={<ProtectedRoute />}>
            <Route path="/projetos" element={<Projetos />} />
            <Route path="/projetos/:id" element={<Editor />} />
            <Route path="/notas" element={<Notas />} />
            <Route path="/snapshots/:id" element={<Snapshot />} />
        </Route>

        {/* Qualquer outro endereço vai para os projetos (ou para o login, se não houver sessão) */}
        <Route path="*" element={<Navigate to="/projetos" replace />} />
      </Routes>

      {/* Sem sessão (login), o btn settings fica á direita; com sessão estão na navbar */}
      {!utilizador && <SettingsButton />}
    </>
  );
}

export default App;