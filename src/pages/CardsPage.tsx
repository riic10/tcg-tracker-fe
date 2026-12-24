import { useCards, useSets } from '../api/queries';
import BackLink from '../components/BackLink';
import CardControls from '../components/CardControls';
import CardGrid from '../components/CardGrid';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';
import { filterCards, sortCards } from '../lib/prices';
import { useCardFilters } from '../lib/useCardFilters';
import NotFound from './NotFound';

function CardsPage({ categoryId, groupId }: { categoryId: number; groupId: number }) {
  const { data: sets, isPending: setsPending } = useSets(categoryId);
  const { data: cards, isPending: cardsPending, error, refetch } = useCards(groupId);
  const { search, sort, setSearch, setSort } = useCardFilters();

  if (setsPending || cardsPending) return <Loading />;
  if (!cards) return <ErrorMessage error={error} onRetry={refetch} />;
  if (cards.some((card) => card.categoryId !== categoryId)) return <NotFound />;

  const setName = sets?.find((set) => set.groupId === groupId)?.name;
  const shown = sortCards(filterCards(cards, search), sort);

  return (
    <>
      <BackLink to={`/games/${categoryId}`} label="All sets" />
      <h1>{setName ?? 'Cards'}</h1>
      <CardControls search={search} sort={sort} onSearch={setSearch} onSort={setSort} />
      {shown.length === 0 && <p>No cards match your search.</p>}
      <CardGrid cards={shown} />
    </>
  );
}

export default CardsPage;
