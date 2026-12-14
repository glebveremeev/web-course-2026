// CONTROLLER: связывает model и view, обрабатывает события.
import * as model from './model.js';
import * as view from './view.js';

const SEARCH_DELAY = 300;

// Дебаунс: вызывает fn только после паузы delay мс без новых вызовов
function debounce(fn, delay) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

function redraw() {
  view.render(model.getState(), model.getVisiblePosts());
}

async function loadMore(recheckPageEnd) {
  const state = model.getState();
  if (state.isLoading || !state.hasMore || state.error) return;

  const request = model.loadNextPosts();
  redraw(); // показываем «Загрузка…»
  await request;
  redraw();
  recheckPageEnd(); // если конец списка всё ещё виден — грузим дальше
}

export function init() {
  const recheckPageEnd = view.watchPageEnd(() => loadMore(recheckPageEnd));

  const applySearch = debounce((query) => {
    model.setQuery(query);
    redraw();
    recheckPageEnd();
  }, SEARCH_DELAY);

  view.bindSearch(applySearch);

  view.bindRetry(() => {
    model.clearError();
    loadMore(recheckPageEnd);
  });

  loadMore(recheckPageEnd); // первая порция при загрузке страницы
}
