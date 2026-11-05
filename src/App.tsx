import { BrowserRouter, Route, Routes, useLocation } from 'react-router';
import { Toaster } from 'sonner';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Background } from '@/components/effects/Background';
import { Header } from '@/components/Header';
import { lazy, Suspense } from 'react';
import Gone from '@/pages/Gone';

const Create = lazy(() => import('@/pages/Create'));
const Proposal = lazy(() => import('@/pages/Proposal'));
const Result = lazy(() => import('@/pages/Result'));

function Shell() {
  const { theme } = useTheme();
  const { pathname } = useLocation();
  const isCreate = pathname === '/';
  return (
    <>
      <Background />
      <Header showToggle={isCreate} />
      <Suspense fallback={<div className="min-h-[80dvh]" />}>
      <Routes>
        <Route path="/" element={<Create />} />
        <Route path="/p/:id" element={<Proposal />} />
        <Route path="/r/:id" element={<Result />} />
        <Route path="*" element={<Gone reason="not_found" />} />
      </Routes>
      </Suspense>
      {isCreate && (
        <footer className="pb-10 text-center text-xs text-muted">
          Made with too much love · links self-destruct after 48h · GIFs by GIPHY
        </footer>
      )}
      <Toaster
        position="top-center"
        theme={theme === 'romantic' ? 'dark' : 'light'}
        toastOptions={{
          className:
            theme === 'tease'
              ? '!rounded-[14px] !border-[2.5px] !border-[#1b1020] !shadow-[4px_4px_0_#1b1020] !font-semibold'
              : '!rounded-2xl !border-white/10 !bg-[#2a0f1d]/90 !backdrop-blur-xl',
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  );
}
