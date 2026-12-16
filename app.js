function byId(id) {
  return document.getElementById(id);
}

// Створює елемент із текстом і додає його всередину іншого
function addElement(parent, tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) {
    element.className = className;
  }
  parent.append(element);
  return element;
}

// ---------- Збереження в браузері ----------

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}

// Повертає true, якщо вдалося зберегти
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

// ---------- Стан сайту ----------

let currentEra = 0;
let currentHouse = 2;
const visitedHouses = new Set();
const favorites = new Set(load('uzviz-fav'));
let onlyFavorites = false;
let myMemories = load('uzviz-mine');

// ---------- Картки історій ----------

function createStoryCard(story, parent) {
  const index = stories.indexOf(story);
  const source = sources[story.source];
  const card = addElement(parent, 'div', '', 'card');

  addElement(card, 'span', `${story.time} · № ${houses[story.house].number}`, 'badge');
  addElement(card, 'h3', story.person);
  addElement(card, 'p', story.text);

  const row = addElement(card, 'div', '', 'row');
  const link = addElement(row, 'a', 'Джерело: ' + source.name);
  link.href = source.link;
  link.target = '_blank';
  link.rel = 'noopener';

  const button = addElement(row, 'button');

  function updateButton() {
    button.textContent = favorites.has(index) ? '★ В улюблених' : '☆ До улюблених';
  }

  button.onclick = function () {
    if (favorites.has(index)) {
      favorites.delete(index);
    } else {
      favorites.add(index);
    }
    save('uzviz-fav', [...favorites]);
    updateButton();
    if (onlyFavorites) {
      showPeople();
    }
  };
  updateButton();
}

// ---------- Вкладка «Узвіз» ----------

// Опис вибраного будинку та його історії
function showHouseInfo() {
  const house = houses[currentHouse];
  const sheet = byId('sheet');
  sheet.innerHTML = '';

  addElement(sheet, 'span', `Андріївський узвіз, ${house.number}`, 'badge');
  addElement(sheet, 'h2', house.title);
  addElement(sheet, 'p', house.description, 'lead');

  const list = addElement(sheet, 'div', '', 'cards');
  for (const story of stories) {
    if (story.house === currentHouse) {
      createStoryCard(story, list);
    }
  }

  visitedHouses.add(currentHouse);
  byId('seen').textContent = `Відвідано будинків: ${visitedHouses.size} з ${houses.length}`;
}

function selectHouse(index) {
  currentHouse = index;
  for (const element of byId('street').querySelectorAll('.house')) {
    element.classList.toggle('on', Number(element.dataset.i) === index);
  }
  stopReading();
  showHouseInfo();
  playChime();
}

function updateEra() {
  document.body.dataset.era = currentEra;
  [...byId('rail').children].forEach(function (button, index) {
    button.setAttribute('aria-pressed', index === currentEra);
  });
  drawStreet(byId('street'), currentEra, currentHouse);
}

function createEraButtons() {
  eras.forEach(function (era, index) {
    const button = addElement(byId('rail'), 'button', era.year);
    addElement(button, 'small', era.title);
    button.onclick = function () {
      currentEra = index;
      updateEra();
      changeBackgroundSound();
    };
  });
}

// Натискання на будинок мишкою або клавіатурою
byId('street').onclick = function (event) {
  const house = event.target.closest('.house');
  if (house) {
    selectHouse(Number(house.dataset.i));
  }
};

byId('street').onkeydown = function (event) {
  const house = event.target.closest('.house');
  if (house && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    selectHouse(Number(house.dataset.i));
  }
};

byId('tour').onclick = function () {
  visitedHouses.clear();
  selectHouse(0);
  byId('sheet').scrollIntoView({ behavior: 'smooth' });
};

byId('next').onclick = function () {
  selectHouse((currentHouse + 1) % houses.length);
};

// ---------- Читання вголос ----------

function stopReading() {
  if (window.speechSynthesis) {
    speechSynthesis.cancel();
  }
}

byId('speak').onclick = function () {
  let voice;
  if (window.speechSynthesis) {
    voice = speechSynthesis.getVoices().find((item) => item.lang.startsWith('uk'));
  }
  if (!voice) {
    byId('speak').textContent = 'Український голос недоступний';
    return;
  }

  let text = houses[currentHouse].description;
  for (const story of stories) {
    if (story.house === currentHouse) {
      text += ' ' + story.text;
    }
  }

  stopReading();
  const speech = new SpeechSynthesisUtterance(text);
  speech.voice = voice;
  speech.lang = voice.lang;
  speechSynthesis.speak(speech);
};

// ---------- Вкладка «Люди та спогади» ----------

function showPeople() {
  const query = byId('search').value.trim().toLowerCase();
  const chosenHouse = byId('bfilter').value;
  const list = byId('cards');
  list.innerHTML = '';

  for (let i = 0; i < stories.length; i++) {
    const story = stories[i];
    const allText = [story.person, story.time, story.text, houses[story.house].title]
      .join(' ')
      .toLowerCase();

    const rightHouse = chosenHouse === '' || story.house === Number(chosenHouse);
    const rightFavorite = !onlyFavorites || favorites.has(i);

    if (rightHouse && rightFavorite && allText.includes(query)) {
      createStoryCard(story, list);
    }
  }

  if (list.children.length === 0) {
    addElement(list, 'p', 'Нічого не знайдено. Змініть пошук або фільтр.');
  }
}

// Заповнюємо випадні списки будинками
function fillHouseLists() {
  byId('bfilter').add(new Option('Усі будинки', ''));
  houses.forEach(function (house, index) {
    const name = `№ ${house.number} · ${house.title}`;
    byId('bfilter').add(new Option(name, index));
    byId('where').add(new Option(name, index));
  });
}

byId('search').oninput = showPeople;
byId('bfilter').onchange = showPeople;
byId('favs').onclick = function () {
  onlyFavorites = !onlyFavorites;
  byId('favs').setAttribute('aria-pressed', onlyFavorites);
  showPeople();
};

// ---------- Вкладка «Хроніка» ----------

function showTimeline() {
  for (const event of timeline) {
    const item = addElement(byId('time'), 'li');
    addElement(item, 'b', event.year);
    addElement(item, 'span', event.text + ' ');
    const button = addElement(item, 'button', 'Показати будинок');
    button.onclick = function () {
      location.hash = 'uzviz';
      selectHouse(event.house);
      scrollTo(0, 0);
    };
  }
}

// ---------- Вкладка «Порівняння» ----------

// Обрізаємо верхню картинку відповідно до повзунка
function moveSlider() {
  const hidden = 100 - byId('slider').value;
  byId('svgL').style.clipPath = `inset(0 ${hidden}% 0 0)`;
}

function showComparison() {
  const pairs = [['svgL', 'left'], ['svgR', 'right']];
  for (const [svgId, selectId] of pairs) {
    const era = Number(byId(selectId).value);
    byId(svgId).dataset.era = era;
    drawStreet(byId(svgId), era, -1); // -1: жоден будинок не вибраний
  }
  moveSlider();
}

function setupComparison() {
  for (const select of [byId('left'), byId('right')]) {
    eras.forEach(function (era, index) {
      select.add(new Option(era.year, index));
    });
    select.onchange = function () {
      showComparison();
      playChime();
    };
  }
  byId('left').value = 0;
  byId('right').value = 3;
  byId('slider').oninput = moveSlider;
}

// ---------- Вкладка «Вікторина» ----------

let questionNumber = 0;
let score = 0;

function showQuestion() {
  const options = byId('opts');
  options.innerHTML = '';
  byId('qres').textContent = '';
  byId('qnext').hidden = true;

  // запитання закінчилися
  if (questionNumber === quiz.length) {
    byId('qnum').textContent = '';
    byId('qtext').textContent = `Ваш результат: ${score} з ${quiz.length}`;
    addElement(options, 'button', 'Пройти ще раз').onclick = function () {
      questionNumber = 0;
      score = 0;
      showQuestion();
    };
    return;
  }

  const current = quiz[questionNumber];
  byId('qnum').textContent = `Питання ${questionNumber + 1} з ${quiz.length}`;
  byId('qtext').textContent = current.question;

  current.answers.forEach(function (answer, index) {
    addElement(options, 'button', answer).onclick = function () {
      checkAnswer(index);
    };
  });
}

function checkAnswer(index) {
  const current = quiz[questionNumber];
  const buttons = byId('opts').children;

  for (const button of buttons) {
    button.disabled = true;
  }
  buttons[current.correct].setAttribute('aria-pressed', true);

  if (index === current.correct) {
    score++;
    byId('qres').textContent = 'Правильно!';
  } else {
    byId('qres').textContent = `Ні, правильна відповідь: ${current.answers[current.correct]}.`;
  }
  byId('qnext').hidden = false;
  playChime();
}

byId('qnext').onclick = function () {
  questionNumber++;
  showQuestion();
};

// ---------- Вкладка «Мій спогад» ----------

function showMyMemories() {
  const list = byId('mine');
  list.innerHTML = '';

  myMemories.forEach(function (memory, index) {
    const card = addElement(list, 'div', '', 'card');
    addElement(card, 'span', `${memory.y} · № ${houses[memory.h].number}`, 'badge');
    addElement(card, 'h3', memory.w);
    addElement(card, 'p', memory.t);
    addElement(card, 'button', 'Видалити').onclick = function () {
      myMemories.splice(index, 1);
      save('uzviz-mine', myMemories);
      showMyMemories();
    };
  });
}

byId('form').onsubmit = function (event) {
  event.preventDefault(); // щоб сторінка не перезавантажилась

  // w - хто, y - рік, h - будинок, t - текст
  myMemories.unshift({
    w: byId('who').value.trim(),
    y: byId('yr').value,
    h: Number(byId('where').value),
    t: byId('txt').value.trim(),
  });

  const saved = save('uzviz-mine', myMemories);
  byId('msg').textContent = saved
    ? 'Спогад збережено.'
    : 'Браузер не дозволяє зберегти. Запис зникне після закриття сторінки.';

  event.target.reset();
  showMyMemories();
  playChime();
};

// ---------- Звук (Web Audio API) ----------

let audio;
let backgroundTone;
let volume;
let soundOn = false;

// Три короткі ноти одна за одною
function playChime() {
  if (!soundOn) {
    return;
  }
  const era = eras[currentEra];

  [1, 1.25, 1.5].forEach(function (multiplier, index) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + index * 0.11;

    oscillator.type = era.sound;
    oscillator.frequency.value = era.note * multiplier;

    // плавно збільшуємо і зменшуємо гучність
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.06, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 1);

    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 1.1);
  });
}

function changeBackgroundSound() {
  if (!soundOn) {
    return;
  }
  backgroundTone.frequency.value = eras[currentEra].background;
  playChime();
}

byId('sound').onclick = function () {
  soundOn = !soundOn;
  byId('sound').setAttribute('aria-pressed', soundOn);
  byId('sound').textContent = soundOn ? 'Вимкнути звук' : 'Увімкнути звук';

  // звук можна створити лише після натискання користувача
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    backgroundTone = audio.createOscillator();
    volume = audio.createGain();
    backgroundTone.connect(volume).connect(audio.destination);
    backgroundTone.start();
  }
  audio.resume();
  volume.gain.value = soundOn ? 0.025 : 0;
  changeBackgroundSound();
};

// ---------- Листя та сніг ----------

function createFallingLeaves() {
  for (let i = 0; i < 22; i++) {
    const leaf = addElement(byId('fall'), 'i');
    leaf.style.left = `${(i * 47) % 100}%`;
    leaf.style.animationDuration = `${9 + (i % 7)}s`;
    leaf.style.animationDelay = `-${i * 1.3}s`;
  }
}

// ---------- Перемикання вкладок ----------

const pages = ['uzviz', 'people', 'timeline', 'compare', 'quiz', 'memory'];

// Показуємо вкладку, назва якої стоїть в адресі після #
function openPage() {
  const name = location.hash.slice(1);
  const page = pages.includes(name) ? name : 'uzviz';
  stopReading();

  for (const item of pages) {
    byId('v-' + item).hidden = item !== page;
  }
  for (const link of document.querySelectorAll('.tabs a')) {
    if (link.hash === '#' + page) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  if (page === 'people') {
    showPeople();
  }
  if (page === 'compare') {
    showComparison();
  }
  playChime();
}

addEventListener('hashchange', openPage);

// ---------- Запуск сайту ----------

createEraButtons();
fillHouseLists();
setupComparison();
createFallingLeaves();
showTimeline();
updateEra();
showHouseInfo();
showQuestion();
showMyMemories();
openPage();
