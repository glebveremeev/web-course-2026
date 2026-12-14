// VIEW: всё, что связано с DOM. Данные сюда приходят аргументами.

function createCard(post) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h2');
  title.className = 'card__title';
  title.textContent = post.title;

  const body = document.createElement('p');
  body.className = 'card__body';
  body.textContent = post.body;

  const author = document.createElement('span');
  author.className = 'card__author';
  author.textContent = `Автор (userId): ${post.userId}`;

  card.append(title, body, author);
  return card;
}

function setHidden(selector, isHidden) {
  document.querySelector(selector).hidden = isHidden;
}

// Перерисовка всего экрана по состоянию
export function render(state, visiblePosts) {
  const list = document.querySelector('#posts');
  list.replaceChildren(...visiblePosts.map(createCard));

  const isEmptyResult = visiblePosts.length === 0 && state.posts.length > 0 && !state.isLoading;
  const isEnd = !state.hasMore && !state.isLoading && !state.error;

  document.querySelector('#error-text').textContent = state.error ?? '';

  setHidden('#loader', !state.isLoading);
  setHidden('#error', !state.error);
  setHidden('#empty', !isEmptyResult);
  setHidden('#end', !isEnd);
}

export function bindSearch(handler) {
  const input = document.querySelector('#search');
  input.addEventListener('input', () => handler(input.value));
}

export function bindRetry(handler) {
  document.querySelector('#retry').addEventListener('click', handler);
}

// Следит за невидимым элементом в конце списка (за 200px до конца страницы).
// Возвращает функцию, которая заставляет проверить его видимость ещё раз.
export function watchPageEnd(onReach) {
  const sentinel = document.querySelector('#sentinel');

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) onReach();
    },
    { rootMargin: '200px' }
  );

  observer.observe(sentinel);

  return () => {
    observer.unobserve(sentinel);
    observer.observe(sentinel);
  };
}
