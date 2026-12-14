// MODEL: данные и работа с сервером. Ничего не знает про DOM.

const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const N_PER_FETCH = 10; // сколько постов грузим за один запрос
const TOTAL_POSTS = 100; // всего постов в API

// Общий массив всех загруженных постов + служебные флаги
const state = {
  posts: [],
  query: '',
  isLoading: false,
  hasMore: true,
  error: null,
};

export function getState() {
  return state;
}

export function setQuery(query) {
  state.query = query;
}

export function clearError() {
  state.error = null;
}

// Фильтр по подстроке в title (без учёта регистра), по уже загруженным данным
export function getVisiblePosts() {
  const query = state.query.trim().toLowerCase();
  return state.posts.filter((post) => post.title.toLowerCase().includes(query));
}

function getErrorMessage(error) {
  if (error instanceof TypeError) {
    return 'Не удалось подключиться к серверу. Проверьте интернет.';
  }
  return error.message;
}

// Загружает следующую порцию постов и добавляет её в конец массива
export async function loadNextPosts() {
  if (state.isLoading || !state.hasMore) return;

  state.isLoading = true;
  state.error = null;

  try {
    const start = state.posts.length;
    const response = await fetch(`${API_URL}?_start=${start}&_limit=${N_PER_FETCH}`);

    if (!response.ok) {
      throw new Error(`Сервер вернул ошибку ${response.status}`);
    }

    const newPosts = await response.json();
    state.posts = [...state.posts, ...newPosts];
    state.hasMore = newPosts.length === N_PER_FETCH && state.posts.length < TOTAL_POSTS;
  } catch (error) {
    state.error = getErrorMessage(error);
  } finally {
    state.isLoading = false;
  }
}
