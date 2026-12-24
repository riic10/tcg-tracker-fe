import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import NotFound from '../pages/NotFound';

interface IdRouteProps {
  param: string;
  render: (id: number) => ReactNode;
}

function IdRoute({ param, render }: IdRouteProps) {
  const value = useParams()[param] ?? '';
  return /^[1-9]\d*$/.test(value) ? render(Number(value)) : <NotFound />;
}

export default IdRoute;
