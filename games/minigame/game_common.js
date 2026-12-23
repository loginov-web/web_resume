window.sendGameScore = function () {};

const GAMES_CONFIG = {
  snake: {
    title: "Змейка",
    controls: "Стрелочки / WASD (Пауза: Пробел)",
    script: "minigame/snake.js",
  },
  jumper: {
    title: "Прыгалка",
    controls: "Прыжок: Стрелочка вверх / W (Пауза: Пробел)",
    script: "minigame/jumper.js",
  },
  tennis: {
    title: "Настольный теннис",
    controls: "Ракетка: Стрелочки Вверх-Вниз / W-S (Пауза: Пробел)",
    script: "minigame/tennis.js",
  },
  arkanoid: {
    title: "Арканоид",
    controls: "Ракетка: Мышка / Стрелочки влево-вправо / A-D (Пауза: Пробел)",
    script: "minigame/arkanoid.js",
  },
  shooter: {
    title: "Космо-Шутер",
    controls: "Корабль: Стрелочки Влево-Вправо / A-D | Выстрел: Пробел | Пауза: З/P",
    script: "minigame/shooter.js",
  },
    factory: {
    title: "Завод",
    controls: "Бег: Стрелочки Влево-Вправо / A-D | Прыжок: Вверх / W | Бросок ключа: Пробел | Пауза: P",
    script: "minigame/factory.js",
  },

};

(function initGameRoom() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("game");
  const config = GAMES_CONFIG[slug];

  const titleEl = document.getElementById("gameTitle");
  const controlsEl = document.getElementById("gameControls");
  const canvasEl = document.getElementById("gameCanvas");

  if (!config || !canvasEl) {
    if (titleEl) titleEl.textContent = "Игра не найдена";
    return;
  }

  document.title = `Игра «${config.title}»`;
  if (titleEl) titleEl.textContent = `Игра «${config.title}»`;
  if (controlsEl) controlsEl.textContent = `Управление: ${config.controls}`;
  canvasEl.setAttribute("data-game-slug", slug);

  const script = document.createElement("script");
  script.src = config.script;
  document.body.appendChild(script);
})();
