const historyEl = document.getElementById('history');
const resultEl = document.getElementById('result');
const keys = document.querySelector('.keys');

const state = {
  displayValue: '0',
  firstOperand: null,
  waitingForSecondOperand: false,
  operator: null,
};

const formatNumber = (value) => {
  if (!Number.isFinite(value)) {
    return 'Error';
  }

  const text = String(value);
  if (text.length > 12) {
    return Number(value).toPrecision(10).replace(/\.0+$|(?<=\..*?)0+$/, '');
  }
  return text;
};

const updateScreen = () => {
  resultEl.textContent = state.displayValue;

  if (state.operator && state.firstOperand !== null) {
    historyEl.textContent = `${state.firstOperand} ${state.operator}`;
  } else {
    historyEl.innerHTML = '&nbsp;';
  }
};

const inputDigit = (digit) => {
  if (state.waitingForSecondOperand) {
    state.displayValue = digit;
    state.waitingForSecondOperand = false;
  } else {
    state.displayValue = state.displayValue === '0' ? digit : state.displayValue + digit;
  }
};

const inputDecimal = () => {
  if (state.waitingForSecondOperand) {
    state.displayValue = '0.';
    state.waitingForSecondOperand = false;
    return;
  }

  if (!state.displayValue.includes('.')) {
    state.displayValue += '.';
  }
};

const calculate = (firstOperand, secondOperand, operator) => {
  switch (operator) {
    case '+':
      return firstOperand + secondOperand;
    case '-':
      return firstOperand - secondOperand;
    case '*':
      return firstOperand * secondOperand;
    case '/':
      return secondOperand === 0 ? Infinity : firstOperand / secondOperand;
    default:
      return secondOperand;
  }
};

const handleOperator = (nextOperator) => {
  const inputValue = Number(state.displayValue);

  if (state.operator && state.waitingForSecondOperand) {
    state.operator = nextOperator;
    updateScreen();
    return;
  }

  if (state.firstOperand === null) {
    state.firstOperand = inputValue;
  } else if (state.operator) {
    const result = calculate(state.firstOperand, inputValue, state.operator);
    const formatted = formatNumber(result);

    if (formatted === 'Error') {
      state.displayValue = 'Error';
      state.firstOperand = null;
      state.operator = null;
      state.waitingForSecondOperand = false;
      updateScreen();
      return;
    }

    state.displayValue = formatted;
    state.firstOperand = Number(state.displayValue);
  }

  state.waitingForSecondOperand = true;
  state.operator = nextOperator;
  updateScreen();
};

const clearCalculator = () => {
  state.displayValue = '0';
  state.firstOperand = null;
  state.waitingForSecondOperand = false;
  state.operator = null;
};

const deleteDigit = () => {
  if (state.waitingForSecondOperand) return;
  state.displayValue = state.displayValue.length > 1 ? state.displayValue.slice(0, -1) : '0';
};

const applyPercent = () => {
  const value = Number(state.displayValue);
  state.displayValue = formatNumber(value / 100);
};

const animateButton = (button) => {
  button.classList.add('pressed');
  window.setTimeout(() => button.classList.remove('pressed'), 110);
};

keys.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  animateButton(button);

  const { action, value } = button.dataset;

  switch (action) {
    case 'number':
      inputDigit(value);
      break;
    case 'decimal':
      inputDecimal();
      break;
    case 'operator':
      handleOperator(value);
      break;
    case 'equals':
      if (state.operator) {
        handleOperator(state.operator);
        state.operator = null;
        state.firstOperand = null;
        historyEl.innerHTML = '&nbsp;';
      }
      break;
    case 'clear':
      clearCalculator();
      break;
    case 'delete':
      deleteDigit();
      break;
    case 'percent':
      applyPercent();
      break;
    default:
      break;
  }

  updateScreen();
});

updateScreen();
