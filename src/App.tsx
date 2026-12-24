import { Route, Routes } from 'react-router';
import IdRoute from './components/IdRoute';
import Layout from './components/Layout';
import CardPage from './pages/CardPage';
import CardsPage from './pages/CardsPage';
import GamesPage from './pages/GamesPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import SetsPage from './pages/SetsPage';
import WatchlistPage from './pages/WatchlistPage';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="games" element={<GamesPage />} />
        <Route
          path="games/:categoryId"
          element={<IdRoute param="categoryId" render={(id) => <SetsPage categoryId={id} />} />}
        />
        <Route
          path="games/:categoryId/sets/:groupId"
          element={
            <IdRoute
              param="categoryId"
              render={(categoryId) => (
                <IdRoute
                  param="groupId"
                  render={(groupId) => <CardsPage categoryId={categoryId} groupId={groupId} />}
                />
              )}
            />
          }
        />
        <Route
          path="cards/:productId"
          element={<IdRoute param="productId" render={(id) => <CardPage productId={id} />} />}
        />
        <Route path="watchlist" element={<WatchlistPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
