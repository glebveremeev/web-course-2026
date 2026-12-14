import { memo } from 'react';

/**
 * Счётчики задач.
 * @param {Object} props
 * @param {number} props.total - всего
 * @param {number} props.active - осталось
 * @param {number} props.completed - выполнено
 */
function Stats({ total, active, completed }) {
  return (
    <p className="stats">
      Всего: {total}, Осталось: {active}, Выполнено: {completed}
    </p>
  );
}

export default memo(Stats);
