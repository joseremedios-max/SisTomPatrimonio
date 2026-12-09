import { lazy } from 'react';
import { Navigate, Route } from 'react-router-dom';
import PublicLayout from '../layout/PublicLayout';
import { AdminLayout } from '../layout/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import HomeMapPage from '../pages/public/HomeMapPage';
import { NaturezaBem } from '../types/dtos';

const AcervoPublicoPage = lazy(() => import('../pages/public/AcervoPublicoPage'));
const CategoriaPublicaPage = lazy(() => import('../pages/public/CategoriaPublicaPage'));
const FichaPublicaPage = lazy(() => import('../pages/public/FichaPublicaPage'));
const ReportarInconsistenciaPage = lazy(() => import('../pages/public/ReportarInconsistenciaPage'));
const MapaPublicoPage = lazy(() => import('../pages/public/MapaPublicoPage'));
const SaoLuisPage = lazy(() => import('../pages/public/SaoLuisPage'));
const SobrePage = lazy(() => import('../pages/public/SobrePage'));

const LoginPage = lazy(() => import('../pages/admin/auth/LoginPage'));
const TwoFactorPage = lazy(() => import('../pages/admin/auth/TwoFactorPage'));
const RecoverCredentialsPage = lazy(() => import('../pages/admin/auth/RecoverCredentialsPage'));

const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const BensPage = lazy(() => import('../pages/admin/BensPage'));
const ProtecaoPage = lazy(() => import('../pages/admin/ProtecaoPage'));
const ModuloJuridicoPage = lazy(() => import('../pages/admin/ModuloJuridicoPage'));
const DocumentosPage = lazy(() => import('../pages/admin/DocumentosPage'));
const RiscoPage = lazy(() => import('../pages/admin/RiscoPage'));
const GeorreferenciamentoPage = lazy(() => import('../pages/admin/GeorreferenciamentoPage'));
const RelatoriosPage = lazy(() => import('../pages/admin/RelatoriosPage'));
const UsuariosPage = lazy(() => import('../pages/admin/UsuariosPage'));
const ConfiguracoesPage = lazy(() => import('../pages/admin/ConfiguracoesPage'));

const VistoriasPage = lazy(() =>
  import('../pages/admin/VistoriasPage').then((m) => ({ default: m.VistoriasPage }))
);
const BemCulturalWizardPage = lazy(() =>
  import('../pages/admin/BemCulturalWizardPage').then((m) => ({ default: m.BemCulturalWizardPage }))
);
const SalvaguardaPage = lazy(() =>
  import('../pages/admin/SalvaguardaPage').then((m) => ({ default: m.SalvaguardaPage }))
);
const AuditoriaPage = lazy(() =>
  import('../pages/admin/AuditoriaPage').then((m) => ({ default: m.AuditoriaPage }))
);

export default function AppRoutes() {
  return (
    <>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomeMapPage />} />
        <Route path="/mapa" element={<MapaPublicoPage />} />
        <Route path="/mapa/sao-luis" element={<SaoLuisPage />} />
        <Route path="/sobre" element={<SobrePage />} />
        <Route path="/acervo" element={<AcervoPublicoPage />} />
        <Route path="/acervo/material" element={<CategoriaPublicaPage natureza={NaturezaBem.MATERIAL_EDIFICADO} />} />
        <Route path="/acervo/imaterial" element={<CategoriaPublicaPage natureza={NaturezaBem.IMATERIAL} />} />
        <Route path="/acervo/arqueologico" element={<CategoriaPublicaPage natureza={NaturezaBem.ARQUEOLOGICO} />} />
        <Route path="/acervo/:id" element={<FichaPublicaPage />} />
        <Route path="/ficha/:id" element={<FichaPublicaPage />} />
        <Route path="/relatar-inconsistencia" element={<ReportarInconsistenciaPage />} />
        <Route path="/reportar-inconsistencia" element={<ReportarInconsistenciaPage />} />
      </Route>

      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin/2fa" element={<TwoFactorPage />} />
      <Route path="/admin/recuperar-credenciais" element={<RecoverCredentialsPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          {/* Rotas acessíveis a todos os perfis autenticados (ADMIN, TECNICO, JURIDICO, CONSULTOR, LEITOR) */}
          <Route path="/admin" element={<DashboardPage />} />
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/bens" element={<BensPage />} />
          <Route path="/admin/protecao" element={<ProtecaoPage />} />
          <Route path="/admin/processos" element={<ModuloJuridicoPage />} />
          <Route path="/admin/documentos" element={<DocumentosPage />} />
          <Route path="/admin/risco" element={<RiscoPage />} />
          <Route path="/admin/georreferenciamento" element={<GeorreferenciamentoPage />} />
          <Route path="/admin/relatorios" element={<RelatoriosPage />} />

          {/* Rotas exclusivas para Corpo Técnico e Peritos (ADMIN, TECNICO, CONSULTOR) */}
          <Route element={<ProtectedRoute perfisPermitidos={['ADMIN', 'TECNICO', 'CONSULTOR']} />}>
            <Route path="/admin/vistorias" element={<VistoriasPage />} />
          </Route>

          {/* Rotas exclusivas de Cadastro Wizard, Salvaguarda e Auditoria (ADMIN, TECNICO) */}
          <Route element={<ProtectedRoute perfisPermitidos={['ADMIN', 'TECNICO']} />}>
            <Route path="/admin/bens/novo" element={<BemCulturalWizardPage />} />
            <Route path="/admin/bens/:id/editar" element={<BemCulturalWizardPage />} />
            <Route path="/admin/salvaguarda" element={<SalvaguardaPage />} />
            <Route path="/admin/auditoria" element={<AuditoriaPage />} />
          </Route>

          {/* Rotas exclusivas de Governança e Administração Geral (ADMIN) */}
          <Route element={<ProtectedRoute perfisPermitidos={['ADMIN']} />}>
            <Route path="/admin/usuarios" element={<UsuariosPage />} />
            <Route path="/admin/configuracoes" element={<ConfiguracoesPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </>
  );
}
