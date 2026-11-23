import { useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import GiftIntro from './components/GiftIntro';

function StorefrontRoutes() {
  const { pathname } = useLocation();
  const [siteRevealed, setSiteRevealed] = useState(false);
  const isPersonalizedRoute = pathname === '/personalized' || pathname.startsWith('/personalized/');
  const showStorefront = pathname === '/' || pathname === '/categories' || isPersonalizedRoute;

  if (!showStorefront) return null;

  return (
    <>
      <GiftIntro onReveal={setSiteRevealed} />
      <div className={`gift-site${siteRevealed ? ' gift-site--revealed' : ''}`}>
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
