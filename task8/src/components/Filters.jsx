import { memo } from 'react';
import { FILTERS } from '../model/todoModel.js';

/**
 * Кнопки фильтров (берутся из массива FILTERS в модели).
 * @param {Object} props
 * @param {string} props.activeId - id выбранного фильтра
 * @param {(id: string) => void} props.onChange - выбрать фильтр
 */
function Filters({ activeId, onChange }) {
  return (
    <div className="filters">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={filter.id === activeId ? 'filter filter--active' : 'filter'}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export default memo(Filters);
