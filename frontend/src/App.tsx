import { ToastContainer } from 'react-toastify'
import SettingsButton from './components/settings/SettingsButton'
import { useTheme } from './context/ThemeContext'

function App() {
  const { t } = useTheme()

  return (
    <>
      <ToastContainer />
      <div className="p-8">
        <h1 className="text-3xl font-bold">CommonPlan</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{t('app.subtitle')}</p>
      </div>
      <SettingsButton />
    </>
  )
}

export default App
