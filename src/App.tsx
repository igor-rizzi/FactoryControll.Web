import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Colaboradores from './pages/Colaboradores'
import Reembolsos from './pages/Reembolsos'
import Usuarios from './pages/Usuarios'
import Cargos from './pages/Cargos'
import Funcoes from './pages/Funcoes'
import TipoDespesas from './pages/TipoDespesas'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/colaboradores" element={<Colaboradores />} />
          <Route path="/reembolsos" element={<Reembolsos />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/cargos" element={<Cargos />} />
          <Route path="/funcoes" element={<Funcoes />} />
          <Route path="/tipo-despesas" element={<TipoDespesas />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App