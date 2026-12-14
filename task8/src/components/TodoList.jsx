import { memo } from 'react';
import TodoItem from './TodoItem.jsx';

/**
 * Список задач.
 * @param {Object} props
 * @param {Array<{id: string, text: string, completed: boolean}>} props.todos - задачи для показа
 * @param {(id: string) => void} props.onToggle - переключить выполнение
 * @param {(id: string) => void} props.onDelete - удалить задачу
 * @param {(id: string, text: string) => void} props.onEdit - изменить текст
 */
function TodoList({ todos, onToggle, onDelete, onEdit }) {
  if (todos.length === 0) {
    return <p className="empty">Задач нет</p>;
  }

  return (
    <ul className="list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />
      ))}
    </ul>
  );
}

export default memo(TodoList);
