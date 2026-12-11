// Бесплатное API без ключа, отдаёт курсы ВСЕХ валют мира относительно доллара
const API_URL = 'https://open.er-api.com/v6/latest/USD';

const amountEl = document.getElementById('amount');
const fromEl = document.getElementById('from');
const toEl = document.getElementById('to');
const resultEl = document.getElementById('result');
const historyEl = document.getElementById('history');

// Достаём историю из LocalStorage, если там пусто - берём пустой массив
let history = JSON.parse(localStorage.getItem('history')) || [];
let rates = {}; // сюда сложим курсы после загрузки

// Названия валют по-русски браузер умеет сам, API для этого не нужен
const names = new Intl.DisplayNames(['ru'], { type: 'currency' });

function getName(code) {
  try {
    const name = names.of(code);
    // Делаем первую букву заглавной, так красивее
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch (err) {
    return code; // если вдруг названия нет - покажем код
  }
}

// Загружаем курсы один раз при открытии страницы и заполняем списки
async function loadRates() {
  resultEl.textContent = 'Загружаю список валют...';
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    rates = data.rates;

    // Сортируем валюты по названию, чтобы искать было удобнее
    Object.keys(rates)
      .sort((a, b) => getName(a).localeCompare(getName(b), 'ru'))
      .forEach(code => {
        fromEl.add(new Option(getName(code), code));
        toEl.add(new Option(getName(code), code));
      });

    fromEl.value = 'USD';
    toEl.value = 'KGS';
    resultEl.textContent = '';
  } catch (err) {
    resultEl.textContent = 'Не удалось загрузить курсы, проверьте интернет';
  }
}

function convert() {
  const amount = parseFloat(amountEl.value);
  if (isNaN(amount) || amount < 0) {
    resultEl.textContent = 'Введите нормальную сумму';
    return;
  }
  if (!rates[fromEl.value]) {
    resultEl.textContent = 'Курсы ещё не загрузились';
    return;
  }

  // Все курсы идут от доллара: сначала переводим в доллары, потом в нужную валюту
  const result = (amount / rates[fromEl.value] * rates[toEl.value]).toFixed(2);
  const text = `${amount} ${getName(fromEl.value)} = ${result} ${getName(toEl.value)}`;

  resultEl.textContent = text;
  saveToHistory(text);
}

function saveToHistory(text) {
  // Новая запись идёт в начало списка, храним максимум 10 штук
  history.unshift(text);
  history = history.slice(0, 10);
  localStorage.setItem('history', JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  historyEl.innerHTML = '';
  history.forEach((item, index) => {
    const li = document.createElement('li');
    li.textContent = item;

    // Кнопка удаления конкретной записи
    const del = document.createElement('button');
    del.textContent = '×';
    del.onclick = () => {
      history.splice(index, 1);
      localStorage.setItem('history', JSON.stringify(history));
      renderHistory();
    };

    li.appendChild(del);
    historyEl.appendChild(li);
  });
}

// Меняем валюты местами
document.getElementById('swap').onclick = () => {
  [fromEl.value, toEl.value] = [toEl.value, fromEl.value];
};

document.getElementById('convert').onclick = convert;

document.getElementById('clear').onclick = () => {
  history = [];
  localStorage.removeItem('history');
  renderHistory();
};

// Показываем сохранённую историю и грузим курсы при открытии страницы
renderHistory();
loadRates();
