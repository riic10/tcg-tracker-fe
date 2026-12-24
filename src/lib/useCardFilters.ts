import { CARD_SORTS, type CardSort } from './prices';
import { useUrlParams } from './useUrlParams';

const DEFAULT_SORT: CardSort = 'price';

export function useCardFilters() {
  const { params, setParam } = useUrlParams();

  return {
    search: params.get('q') ?? '',
    sort: CARD_SORTS.find((option) => option === params.get('sort')) ?? DEFAULT_SORT,
    setSearch: (text: string) => setParam('q', text),
    setSort: (option: CardSort) => setParam('sort', option === DEFAULT_SORT ? '' : option),
  };
}
