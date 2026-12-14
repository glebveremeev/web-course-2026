import { memo } from 'react';
import { SORTS } from '../model/todoModel.js';

/**
 * Выпадающий список сортировок (берутся из массива SORTS в модели).
 * @param {Object} props
 * @param {string} props.sortId - id выбранной сортировки
 * @param {(id: string) => void} props.onChange - выбрать сортировку
 */
function Sort({ sortId, onChange }) {
  return (
    <select value={sortId} onChange={(event) => onChange(event.target.value)}>
      {SORTS.map((sort) => (
        <option key={sort.id} value={sort.id}>
          {sort.label}
        </option>
      ))}
    </select>
  );
}

export default memo(Sort);
