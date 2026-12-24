import { Route, Routes } from 'react-router';
import IdRoute from './components/IdRoute';
import Layout from './components/Layout';
import GamesPage from './pages/GamesPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import SetsPage from './pages/SetsPage';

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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
