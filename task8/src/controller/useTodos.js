// CONTROLLER: состояние приложения и действия над ним (пользовательский хук).
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  DEFAULT_FILTER,
  DEFAULT_SORT,
  createTodo,
  fetchServerTodos,
  getStats,
  getVisibleTodos,
  loadTodos,
  saveTodos,
} from '../model/todoModel.js';

export function useTodos() {
  // функция в useState — загрузка из localStorage выполнится только один раз
  const [todos, setTodos] = useState(loadTodos);
  const [filterId, setFilterId] = useState(DEFAULT_FILTER);
  const [sortId, setSortId] = useState(DEFAULT_SORT);
  const [loadError, setLoadError] = useState('');

  // сохраняем список при каждом его изменении
  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  // useCallback + функциональные обновления: функции не пересоздаются,
  // поэтому memo-компоненты не перерисовываются зря
  const addTodo = useCallback((text, completed) => {
    setTodos((prev) => [...prev, createTodo(text, completed)]);
  }, []);

  const toggleTodo = useCallback((id) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo))
    );
  }, []);

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  const editTodo = useCallback((id, text) => {
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, text } : todo)));
  }, []);

  const loadFromServer = useCallback(async () => {
    try {
      setLoadError('');
      const serverTodos = await fetchServerTodos();
      setTodos((prev) => [...prev, ...serverTodos]);
    } catch (error) {
      setLoadError(error instanceof TypeError ? 'Не удалось подключиться к серверу' : error.message);
    }
  }, []);

  // useMemo: пересчитываем только когда поменялись данные
  const visibleTodos = useMemo(
    () => getVisibleTodos(todos, filterId, sortId),
    [todos, filterId, sortId]
  );
  const stats = useMemo(() => getStats(todos), [todos]);

  return {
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
  };
}
