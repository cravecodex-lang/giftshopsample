import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AdminSignInPage from './pages/AdminSignInPage';
import WriteReviewPage from './pages/WriteReviewPage';
import GiftIntro from './components/GiftIntro';

const GiftAdminDashboardPreview = lazy(() => import('./components/GiftAdminDashboardPreview'));

function StorefrontRoutes() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [siteRevealed, setSiteRevealed] = useState(false);
  const isAdminRoute = pathname === '/admin26' || pathname === '/admin26/';
  const isAdminPreviewRoute = import.meta.env.DEV && pathname === '/admin26/preview';
  const isPersonalizedRoute = pathname === '/personalized' || pathname.startsWith('/personalized/');
  const isRelationshipRoute = pathname.startsWith('/relationship/');
  const isReviewRoute = pathname === '/write-review';
  const showIntro = pathname !== '/contact' && pathname !== '/checkout';
  const showStorefront = pathname === '/'
    || pathname === '/categories'
    || pathname === '/farewell-gifts'
    || pathname === '/combos'
    || pathname === '/gifts-under-99'
    || pathname === '/gifts-100-to-299'
    || pathname === '/gifts-300-to-599'
    || pathname === '/new-arrivals'
    || pathname === '/contact'
    || pathname === '/checkout'
    || isPersonalizedRoute
    || isRelationshipRoute;

  if (isAdminPreviewRoute) {
    return (
      <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#F9F6F3] text-sm text-[#754A6C]">Loading dashboard preview…</main>}>
        <GiftAdminDashboardPreview onExit={() => navigate('/admin26/')} />
      </Suspense>
    );
  }
  if (isAdminRoute) return <AdminSignInPage />;
  if (isReviewRoute) return <WriteReviewPage />;
  if (!showStorefront) return null;

  return (
    <>
      {showIntro && <GiftIntro onReveal={setSiteRevealed} />}
      <div className={`gift-site${siteRevealed || !showIntro ? ' gift-site--revealed' : ''}`}>
        <HomePage />
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <StorefrontRoutes />
    </BrowserRouter>
  );
}

export default App;
