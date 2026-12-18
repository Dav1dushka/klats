// Клац: вибір товару, форма замовлення, фільтр каталогу та звук перемикачів

/* ---------- Форма замовлення ---------- */
const form = document.querySelector('#order-form');

if (form) {
  const model = form.elements.model;
  const status = document.querySelector('#form-status');

  // товар можна передати з каталогу: index.html?model=klats-75#order
  const selectModel = (id) => {
    const exists = [...model.options].some((option) => option.value === id);
    if (exists) model.value = id;
  };

  selectModel(new URLSearchParams(location.search).get('model'));

  document.querySelectorAll('[data-model]').forEach((link) => {
    link.addEventListener('click', () => selectModel(link.dataset.model));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const product = model.selectedOptions[0].textContent;
    status.textContent =
      `Форму заповнено правильно, обрано: ${product}. ` +
      'Сайт навчальний, тому замовлення нікуди не надіслано.';
    form.reset();
  });
}

/* ---------- Фільтр каталогу ---------- */
const filterKeys = document.querySelectorAll('[data-filter]');

filterKeys.forEach((key) => {
  key.addEventListener('click', () => {
    const kind = key.dataset.filter;
    let shown = 0;

    filterKeys.forEach((other) => {
      other.setAttribute('aria-pressed', String(other === key));
    });

    document.querySelectorAll('.card').forEach((card) => {
      const visible = kind === 'all' || card.dataset.kind === kind;
      card.hidden = !visible;
      if (visible) shown += 1;
    });

    document.querySelector('#found').textContent = `Показано товарів: ${shown}`;
  });
});

/* ---------- Звук перемикачів (Web Audio API) ---------- */
let audio;

// короткий шумовий удар: частота задає тембр, тривалість задає «глухість»
function hit(time, frequency, duration, volume) {
  const length = Math.ceil(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }

  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = 1.6;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(time);
}

const sounds = {
  linear: (t) => {
    hit(t, 420, 0.07, 1.6);
    hit(t + 0.13, 900, 0.04, 0.5);
  },
  tactile: (t) => {
    hit(t, 1300, 0.02, 0.5);
    hit(t + 0.025, 520, 0.07, 1.8);
    hit(t + 0.15, 1100, 0.04, 0.7);
  },
  clicky: (t) => {
    hit(t, 4200, 0.012, 2.2);
    hit(t + 0.03, 800, 0.06, 1.6);
    hit(t + 0.15, 3600, 0.012, 1.5);
  },
};

document.querySelectorAll('[data-sound]').forEach((key) => {
  key.addEventListener('click', () => {
    audio = audio || new AudioContext();
    audio.resume();
    sounds[key.dataset.sound](audio.currentTime + 0.01);
  });
});
