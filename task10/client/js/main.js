// CONTROLLER: точка входа, обработчики событий, связывает api.js и ui.js
import * as api from './api.js';
import * as ui from './ui.js';

const SETTINGS_KEY = 'zen-money-settings';

// В localStorage — только настройки интерфейса (последний фильтр и тема)
function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // хранилище недоступно — не страшно
  }
}

function byId(id) {
  return document.getElementById(id);
}

function init() {
  // состояние живёт внутри init, а не в глобальных переменных
  const state = { categories: [], transactions: [], editingId: null };
  const settings = loadSettings();

  async function loadCategories() {
    // при первой загрузке берём сохранённый фильтр, потом — текущий выбор
    const selected = state.categories.length === 0 ? readSavedFilters().category_id : byId('filter-category').value;
    state.categories = await api.getCategories();
    ui.renderFormCategories(state.categories, byId('type').value);
    ui.renderFilterCategories(state.categories, selected);
  }

  function readSavedFilters() {
    return settings.filters ?? {};
  }

  async function loadTransactions() {
    try {
      const filters = ui.readFilters();
      saveSettings({ ...settings, filters });
      state.transactions = await api.getTransactions(filters);
      ui.renderTransactions(state.transactions);
      ui.renderSummary(state.transactions);
    } catch (error) {
      ui.showMessage(error.message);
    }
  }

  // Простая клиентская валидация (сервер всё равно проверяет заново)
  function validateForm(data) {
    if (Number.isNaN(data.amount) || data.amount <= 0) return 'Введите сумму больше 0';
    if (!data.category_id) return 'Выберите категорию';
    if (!data.date) return 'Укажите дату';
    return '';
  }

  async function handleTransactionSubmit(event) {
    event.preventDefault();
    const { type, ...data } = ui.readTransactionForm(); // type нужен только для выбора категории
    const error = validateForm(data);
    if (error) return ui.showMessage(error);

    try {
      if (state.editingId) {
        await api.updateTransaction(state.editingId, data);
      } else {
        await api.createTransaction(data);
      }
      state.editingId = null;
      ui.resetTransactionForm();
      ui.showMessage('Сохранено', false);
      await loadTransactions();
    } catch (err) {
      ui.showMessage(err.message);
    }
  }

  async function handleCategorySubmit(event) {
    event.preventDefault();
    const category = ui.readCategoryForm();
    if (category.name === '') return ui.showMessage('Введите название категории');

    try {
      await api.createCategory(category);
      ui.resetCategoryForm();
      await loadCategories();
      ui.showMessage('Категория создана', false);
    } catch (err) {
      ui.showMessage(err.message);
    }
  }

  async function handleListClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === 'edit') {
      const transaction = state.transactions.find((t) => t.id === id);
      state.editingId = id;
      ui.fillTransactionForm(transaction, state.categories);
      return;
    }

    try {
      await api.deleteTransaction(id);
      ui.showMessage('Операция удалена', false);
      await loadTransactions();
    } catch (err) {
      ui.showMessage(err.message);
    }
  }

  function cancelEditing() {
    state.editingId = null;
    ui.resetTransactionForm();
    ui.renderFormCategories(state.categories, byId('type').value);
  }

  function resetFilters() {
    ui.writeFilters({});
    byId('filter-category').value = '';
    loadTransactions();
  }

  function toggleTheme() {
    settings.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    ui.applyTheme(settings.theme);
    saveSettings({ ...settings, filters: ui.readFilters() });
  }

  byId('transaction-form').addEventListener('submit', handleTransactionSubmit);
  byId('category-form').addEventListener('submit', handleCategorySubmit);
  byId('transactions').addEventListener('click', handleListClick);
  byId('cancel-btn').addEventListener('click', cancelEditing);
  byId('filters-form').addEventListener('change', loadTransactions);
  byId('filter-reset').addEventListener('click', resetFilters);
  byId('theme-toggle').addEventListener('click', toggleTheme);
  byId('type').addEventListener('change', () => {
    ui.renderFormCategories(state.categories, byId('type').value);
  });

  ui.applyTheme(settings.theme ?? 'light');
  ui.resetTransactionForm();
  ui.writeFilters(readSavedFilters());

  loadCategories()
    .then(loadTransactions)
    .catch((error) => ui.showMessage(error.message));
}

init();
