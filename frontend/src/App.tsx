import { Suspense } from 'react';
import { Routes } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-semibold text-slate-600">
          Carregando módulo SIP-MA...
        </div>
      }
    >
      <Routes>{AppRoutes()}</Routes>
    </Suspense>
  );
}
