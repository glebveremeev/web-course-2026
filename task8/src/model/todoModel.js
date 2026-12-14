// MODEL: данные и чистые функции. Ничего не знает про React.

// Фильтры: чтобы добавить новый, достаточно добавить объект в массив
export const FILTERS = [
  { id: 'all', label: 'Все', predicate: () => true },
  { id: 'active', label: 'Активные', predicate: (todo) => !todo.completed },
  { id: 'completed', label: 'Завершённые', predicate: (todo) => todo.completed },
];

// Сортировки: чтобы добавить новую, достаточно добавить объект в массив
export const SORTS = [
  { id: 'new', label: 'Сначала новые', compare: (a, b) => b.createdAt - a.createdAt },
  { id: 'old', label: 'Сначала старые', compare: (a, b) => a.createdAt - b.createdAt },
  { id: 'az', label: 'По алфавиту (А→Я)', compare: (a, b) => a.text.localeCompare(b.text, 'ru') },
  { id: 'za', label: 'По алфавиту (Я→А)', compare: (a, b) => b.text.localeCompare(a.text, 'ru') },
];

export const DEFAULT_FILTER = 'all';
export const DEFAULT_SORT = 'new';

// Возвращает текст ошибки или пустую строку, если всё хорошо
export function validateText(text) {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 'Введите текст задачи';
  if (trimmed.length < 3) return 'Минимум 3 символа';
  if (trimmed.length > 100) return 'Максимум 100 символов';
  return '';
}

export function createTodo(text, completed = false) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text: text.trim(),
    completed,
    createdAt: Date.now(),
  };
}

// Фильтрация + сортировка. [...list].sort — чтобы не мутировать исходный массив
export function getVisibleTodos(todos, filterId, sortId) {
  const filter = FILTERS.find((item) => item.id === filterId) ?? FILTERS[0];
  const sort = SORTS.find((item) => item.id === sortId) ?? SORTS[0];
  const filtered = todos.filter(filter.predicate);
  return [...filtered].sort(sort.compare);
}

export function getStats(todos) {
  const completed = todos.filter((todo) => todo.completed).length;
  return { total: todos.length, completed, active: todos.length - completed };
}

// Работа с localStorage
const STORAGE_KEY = 'todo-react-items';

export function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveTodos(todos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // хранилище недоступно — просто не сохраняем
  }
}

// Загрузка задач с jsonplaceholder (опционально)
export async function fetchServerTodos() {
  const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
  if (!response.ok) {
    throw new Error(`Сервер вернул ошибку ${response.status}`);
  }
  const data = await response.json();
  return data.map((item) => createTodo(item.title, item.completed));
}
