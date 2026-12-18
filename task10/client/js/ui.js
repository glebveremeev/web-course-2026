// VIEW: отрисовка и чтение полей. Запросов к серверу здесь нет.

function byId(id) {
  return document.getElementById(id);
}

function formatMoney(value) {
  return value.toFixed(2);
}

export function showMessage(text, isError = true) {
  const box = byId('message');
  box.textContent = text;
  box.className = isError ? 'message message--error' : 'message message--ok';
  box.hidden = text === '';
}

function createOption(value, label) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  return option;
}

// Категории в форме операции — только выбранного типа
export function renderFormCategories(categories, type) {
  const select = byId('category');
  const options = categories.filter((c) => c.type === type).map((c) => createOption(c.id, c.name));
  select.replaceChildren(...options);
}

export function renderFilterCategories(categories, selectedId) {
  const select = byId('filter-category');
  const options = [
    createOption('', 'Все категории'),
    ...categories.map((c) => createOption(c.id, `${c.name} (${c.type === 'income' ? 'доход' : 'расход'})`)),
  ];
  select.replaceChildren(...options);
  select.value = selectedId ?? '';
}

function createTransactionItem(transaction) {
  const item = document.createElement('li');
  item.className = `item item--${transaction.type}`;

  const sign = transaction.type === 'income' ? '+' : '−';
  const info = document.createElement('div');
  info.className = 'item__info';

  const main = document.createElement('strong');
  main.textContent = `${sign}${formatMoney(transaction.amount)} · ${transaction.category_name}`;

  const details = document.createElement('span');
  details.textContent = `${transaction.date}${transaction.comment ? ` — ${transaction.comment}` : ''}`;

  info.append(main, details);

  const buttons = document.createElement('div');
  buttons.className = 'item__buttons';
  [
    ['edit', 'Изменить', 'secondary'],
    ['delete', 'Удалить', 'danger'],
  ].forEach(([action, label, className]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.dataset.action = action;
    button.dataset.id = transaction.id;
    button.textContent = label;
    buttons.append(button);
  });

  item.append(info, buttons);
  return item;
}

export function renderTransactions(transactions) {
  const list = byId('transactions');
  if (transactions.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'Операций нет';
    list.replaceChildren(empty);
    return;
  }
  list.replaceChildren(...transactions.map(createTransactionItem));
}

// Сводка считается на фронтенде по загруженному списку
export function renderSummary(transactions) {
  const sum = (type) =>
    transactions.filter((t) => t.type === type).reduce((total, t) => total + t.amount, 0);

  const income = sum('income');
  const expense = sum('expense');

  byId('sum-income').textContent = formatMoney(income);
  byId('sum-expense').textContent = formatMoney(expense);
  byId('sum-balance').textContent = formatMoney(income - expense);
}

export function readTransactionForm() {
  return {
    amount: byId('amount').value === '' ? NaN : Number(byId('amount').value),
    type: byId('type').value,
    category_id: Number(byId('category').value),
    date: byId('date').value,
    comment: byId('comment').value.trim(),
  };
}

export function resetTransactionForm() {
  byId('transaction-form').reset();
  byId('date').value = new Date().toISOString().slice(0, 10);
  byId('form-title').textContent = 'Новая операция';
  byId('submit-btn').textContent = 'Добавить';
  byId('cancel-btn').hidden = true;
}

export function fillTransactionForm(transaction, categories) {
  byId('type').value = transaction.type;
  renderFormCategories(categories, transaction.type);
  byId('amount').value = transaction.amount;
  byId('category').value = transaction.category_id;
  byId('date').value = transaction.date;
  byId('comment').value = transaction.comment ?? '';
  byId('form-title').textContent = 'Редактирование операции';
  byId('submit-btn').textContent = 'Сохранить';
  byId('cancel-btn').hidden = false;
  byId('amount').focus();
}

export function readCategoryForm() {
  return { name: byId('category-name').value.trim(), type: byId('category-type').value };
}

export function resetCategoryForm() {
  byId('category-form').reset();
}

export function readFilters() {
  return {
    category_id: byId('filter-category').value,
    type: byId('filter-type').value,
    from: byId('filter-from').value,
    to: byId('filter-to').value,
  };
}

export function writeFilters(filters) {
  byId('filter-type').value = filters.type ?? '';
  byId('filter-from').value = filters.from ?? '';
  byId('filter-to').value = filters.to ?? '';
}

export function applyTheme(theme) {
  document.body.dataset.theme = theme;
}
