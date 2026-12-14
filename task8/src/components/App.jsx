import { useTodos } from '../controller/useTodos.js';
import TodoForm from './TodoForm.jsx';
import Filters from './Filters.jsx';
import Sort from './Sort.jsx';
import Stats from './Stats.jsx';
import TodoList from './TodoList.jsx';

function App() {
  const {
    visibleTodos,
    stats,
    filterId,
    sortId,
    loadError,
    setFilterId,
    setSortId,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    loadFromServer,
  } = useTodos();

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTodo} />
      <div className="toolbar">
        <Filters activeId={filterId} onChange={setFilterId} />
        <Sort sortId={sortId} onChange={setSortId} />
      </div>
      <Stats total={stats.total} active={stats.active} completed={stats.completed} />
      <TodoList
        todos={visibleTodos}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
        onEdit={editTodo}
      />
      <button type="button" className="secondary" onClick={loadFromServer}>
        Загрузить задачи с сервера
      </button>
      {loadError && <p className="error">{loadError}</p>}
    </main>
  );
}

export default App;
