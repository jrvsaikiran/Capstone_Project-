(function () {
  'use strict';

  var STORAGE_KEY = 'expenseTracker.expenses.v1';
  var CURRENCY_SYMBOL = '₹';
  var MAX_AMOUNT = 9999999.99;
  var MAX_DESCRIPTION = 100;
  var CATEGORIES = ['Food', 'Transport', 'Rent', 'Utilities', 'Entertainment', 'Health', 'Other'];

  var form = document.getElementById('expense-form');
  var descriptionInput = document.getElementById('description');
  var amountInput = document.getElementById('amount');
  var categorySelect = document.getElementById('category');
  var formMessage = document.getElementById('form-message');
  var totalEl = document.getElementById('total-amount');
  var countEl = document.getElementById('expense-count');
  var topCategoryEl = document.getElementById('top-category');
  var tableEl = document.getElementById('expense-table');
  var bodyEl = document.getElementById('expense-body');
  var emptyEl = document.getElementById('empty-state');
  var clearAllBtn = document.getElementById('clear-all-btn');

  var expenses = loadExpenses();

  function loadExpenses() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isValidStoredExpense);
    } catch (err) {
      console.warn('Could not read saved expenses:', err);
      return [];
    }
  }

  function saveExpenses() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
      return true;
    } catch (err) {
      console.error('Could not save expenses:', err);
      showMessage('Could not save data. Browser storage may be full or disabled.', 'error');
      return false;
    }
  }

  function isValidStoredExpense(e) {
    return e &&
      typeof e.id === 'string' &&
      typeof e.description === 'string' &&
      Number.isInteger(e.amountMinor) && e.amountMinor > 0 &&
      typeof e.category === 'string' &&
      typeof e.date === 'string';
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  function todayISO() {
    var d = new Date();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
  }

  function formatMoney(minor) {
    var major = minor / 100;
    return CURRENCY_SYMBOL + major.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatDate(iso) {
    var parts = iso.split('-');
    if (parts.length !== 3) return iso;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function validate(values) {
    var errors = {};
    var desc = values.description.trim();

    if (!desc) {
      errors.description = 'Description is required.';
    } else if (desc.length > MAX_DESCRIPTION) {
      errors.description = 'Maximum ' + MAX_DESCRIPTION + ' characters.';
    }

    var amountStr = values.amount.trim();
    if (!amountStr) {
      errors.amount = 'Amount is required.';
    } else if (!/^\d+(\.\d{1,2})?$/.test(amountStr)) {
      errors.amount = 'Enter a positive number with up to 2 decimals.';
    } else {
      var amountNum = Number(amountStr);
      if (amountNum <= 0) {
        errors.amount = 'Amount must be greater than 0.';
      } else if (amountNum > MAX_AMOUNT) {
        errors.amount = 'Amount is too large.';
      }
    }

    if (!values.category) {
      errors.category = 'Please select a category.';
    } else if (CATEGORIES.indexOf(values.category) === -1) {
      errors.category = 'Invalid category.';
    }

    return errors;
  }

  function showFieldErrors(errors) {
    ['description', 'amount', 'category'].forEach(function (name) {
      var field = document.getElementById('field-' + name);
      var errEl = document.getElementById(name + '-error');
      if (errors[name]) {
        field.classList.add('invalid');
        errEl.textContent = errors[name];
      } else {
        field.classList.remove('invalid');
        errEl.textContent = '';
      }
    });
  }

  function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message' + (type ? ' ' + type : '');
  }

  function addExpense(values) {
    var expense = {
      id: generateId(),
      description: values.description.trim(),
      amountMinor: Math.round(Number(values.amount) * 100),
      category: values.category,
      date: todayISO()
    };
    expenses.unshift(expense);
    if (!saveExpenses()) {
      expenses.shift();
      return false;
    }
    return true;
  }

  function deleteExpense(id) {
    var before = expenses.length;
    var backup = expenses.slice();
    expenses = expenses.filter(function (e) { return e.id !== id; });
    if (expenses.length === before) return;
    if (!saveExpenses()) expenses = backup;
    render();
  }

  function clearAll() {
    if (!expenses.length) return;
    if (!window.confirm('Delete ALL expenses? This cannot be undone.')) return;
    expenses = [];
    saveExpenses();
    render();
  }

  function render() {
    renderSummary();
    renderTable();
  }

  function renderSummary() {
    var totalMinor = 0;
    var byCategory = {};

    expenses.forEach(function (e) {
      totalMinor += e.amountMinor;
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amountMinor;
    });

    var topName = '—';
    var topValue = 0;
    Object.keys(byCategory).forEach(function (name) {
      if (byCategory[name] > topValue) {
        topValue = byCategory[name];
        topName = name;
      }
    });

    totalEl.textContent = formatMoney(totalMinor);
    countEl.textContent = String(expenses.length);
    topCategoryEl.textContent = topName;
  }

  function renderTable() {
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);

    var hasItems = expenses.length > 0;
    tableEl.classList.toggle('hidden', !hasItems);
    clearAllBtn.classList.toggle('hidden', !hasItems);
    emptyEl.classList.toggle('hidden', hasItems);

    expenses.forEach(function (e) {
      var tr = document.createElement('tr');
      tr.setAttribute('data-testid', 'expense-row-' + e.id);

      tr.appendChild(makeCell(formatDate(e.date), 'Date'));
      tr.appendChild(makeCell(e.description, 'Description'));

      var catTd = document.createElement('td');
      catTd.setAttribute('data-label', 'Category');
      var badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = e.category;
      catTd.appendChild(badge);
      tr.appendChild(catTd);

      var amountTd = makeCell(formatMoney(e.amountMinor), 'Amount');
      amountTd.className = 'amount';
      tr.appendChild(amountTd);

      var actionTd = document.createElement('td');
      actionTd.className = 'actions';
      actionTd.setAttribute('data-label', 'Actions');
      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-delete';
      delBtn.textContent = 'Delete';
      delBtn.setAttribute('aria-label', 'Delete expense: ' + e.description);
      delBtn.setAttribute('data-testid', 'delete-btn-' + e.id);
      delBtn.addEventListener('click', function () {
        if (window.confirm('Delete "' + e.description + '" (' + formatMoney(e.amountMinor) + ')?')) {
          deleteExpense(e.id);
        }
      });
      actionTd.appendChild(delBtn);
      tr.appendChild(actionTd);

      bodyEl.appendChild(tr);
    });
  }

  function makeCell(text, label) {
    var td = document.createElement('td');
    td.setAttribute('data-label', label);
    td.textContent = text;
    return td;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    showMessage('', '');

    var values = {
      description: descriptionInput.value,
      amount: amountInput.value,
      category: categorySelect.value
    };

    var errors = validate(values);
    showFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      showMessage('Please fix the highlighted fields.', 'error');
      var firstInvalid = form.querySelector('.field.invalid input, .field.invalid select');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (addExpense(values)) {
      form.reset();
      showFieldErrors({});
      showMessage('Expense added.', 'success');
      descriptionInput.focus();
      render();
    }
  });

  clearAllBtn.addEventListener('click', clearAll);
  render();
})();
