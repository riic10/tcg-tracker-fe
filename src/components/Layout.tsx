import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router';
import './Layout.css';

function Layout() {
  useScrollToTopOnNewPage();

  return (
    <div className="layout-container">
      <header className="layout-header">
        <Link to="/" className="layout-logo">
          TCG Tracker
        </Link>
        <Link to="/watchlist" className="layout-link">
          Watchlist
        </Link>
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
}

function useScrollToTopOnNewPage() {
  const { pathname } = useLocation();
  const isNewPage = useNavigationType() === 'PUSH';

  useEffect(() => {
    if (isNewPage) window.scrollTo(0, 0);
  }, [pathname, isNewPage]);
}

export default Layout;
