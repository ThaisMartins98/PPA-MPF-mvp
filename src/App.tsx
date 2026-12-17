import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FilterProvider } from './context/FilterContext'
import { ConfirmedActionsProvider } from './context/ConfirmedActionsContext'
import { JourneyModeProvider } from './context/JourneyModeContext'
import { AppShell } from './components/AppShell'
import { DiagnosisPage } from './pages/DiagnosisPage'
import { RiskDecisionPage } from './pages/RiskDecisionPage'
import { ForumPage } from './pages/ForumPage'
import { MapPage } from './pages/MapPage'
import { CategoryPage } from './pages/CategoryPage'
import { ActionsPage } from './pages/ActionsPage'
import { ConfirmedActionsPage } from './pages/ConfirmedActionsPage'
import { SkuDetailPage } from './pages/SkuDetailPage'
import { LifecyclePage } from './pages/LifecyclePage'
import { SimulationPage } from './pages/SimulationPage'
import { MpfConsensusPage } from './pages/mpf/MpfConsensusPage'
import { MpfProjectionPage } from './pages/mpf/MpfProjectionPage'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
      <FilterProvider>
        <ConfirmedActionsProvider>
          <JourneyModeProvider>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<DiagnosisPage />} />
                <Route path="diagnostico" element={<DiagnosisPage />} />
                <Route path="riscos" element={<RiskDecisionPage />} />
                <Route path="fila-sku" element={<Navigate to="/riscos" replace />} />
                <Route path="governanca" element={<ForumPage />} />
                <Route path="mpf" element={<Navigate to="/mpf/consenso" replace />} />
                {/* MVP: Contexto A/B e Árvore fora do H1'27 — redirecionam. */}
                <Route path="mpf/contexto" element={<Navigate to="/mpf/consenso" replace />} />
                <Route path="mpf/consenso" element={<MpfConsensusPage />} />
                <Route path="mpf/projecao" element={<MpfProjectionPage />} />
                <Route path="mapa" element={<MapPage />} />
                <Route path="categoria" element={<CategoryPage />} />
                <Route path="arvore" element={<Navigate to="/mapa" replace />} />
                <Route path="ciclo-vida" element={<LifecyclePage />} />
                <Route path="acoes" element={<ActionsPage />} />
                <Route path="simulacao" element={<SimulationPage />} />
                <Route path="confirmadas" element={<ConfirmedActionsPage />} />
                <Route path="sku/:id" element={<SkuDetailPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </JourneyModeProvider>
        </ConfirmedActionsProvider>
      </FilterProvider>
    </BrowserRouter>
  )
}
