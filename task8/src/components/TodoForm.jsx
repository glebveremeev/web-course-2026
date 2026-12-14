import { memo, useState } from 'react';
import { validateText } from '../model/todoModel.js';

/**
 * Форма добавления задачи.
 * @param {Object} props
 * @param {(text: string, completed: boolean) => void} props.onAdd - добавить задачу
 */
function TodoForm({ onAdd }) {
  // локальное состояние формы — набор текста не перерисовывает остальное приложение
  const [text, setText] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateText(text);
    if (validationError) {
      setError(validationError);
      return;
    }
    onAdd(text, completed);
    setText('');
    setError('');
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__row">
        <input
          type="text"
          value={text}
          placeholder="Новая задача..."
          onChange={(event) => setText(event.target.value)}
        />
        <select value={String(completed)} onChange={(event) => setCompleted(event.target.value === 'true')}>
          <option value="false">Невыполненная</option>
          <option value="true">Выполненная</option>
        </select>
        <button type="submit">Добавить</button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

export default memo(TodoForm);
