import { memo, useState } from 'react';
import { validateText } from '../model/todoModel.js';

/**
 * Одна задача.
 * @param {Object} props
 * @param {{id: string, text: string, completed: boolean}} props.todo - задача
 * @param {(id: string) => void} props.onToggle - переключить выполнение
 * @param {(id: string) => void} props.onDelete - удалить задачу
 * @param {(id: string, text: string) => void} props.onEdit - изменить текст
 */
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  // локально храним только то, что нужно этому компоненту: режим редактирования и черновик
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  function startEditing() {
    setDraft(todo.text);
    setIsEditing(true);
  }

  function saveEditing() {
    if (validateText(draft)) return; // некорректный текст — остаёмся в режиме редактирования
    onEdit(todo.id, draft.trim());
    setIsEditing(false);
  }

  return (
    <li className="item">
      <input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)} />

      {isEditing ? (
        <>
          <input
            className="item__edit"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="button" onClick={saveEditing}>Сохранить</button>
          <button type="button" className="secondary" onClick={() => setIsEditing(false)}>Отмена</button>
        </>
      ) : (
        <>
          <span className={todo.completed ? 'item__text item__text--done' : 'item__text'}>{todo.text}</span>
          <button type="button" className="secondary" onClick={startEditing}>Изменить</button>
          <button type="button" className="danger" onClick={() => onDelete(todo.id)}>Удалить</button>
        </>
      )}
    </li>
  );
}

export default memo(TodoItem);
