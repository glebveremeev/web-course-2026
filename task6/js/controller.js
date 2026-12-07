// CONTROLLER: связывает Model и View, обрабатывает ввод и игровой цикл.

import { GameModel } from './model.js';
import { GameView } from './view.js';

const MOVE_INTERVAL = 145;

class GameController {
  #model;
  #view;
  #animationId = null;
  #lastMoveTime = 0;
  #accumulator = 0;
  #paused = false;

  constructor(model, view) {
    this.#model = model;
    this.#view = view;

    this.#view.restartButton.addEventListener('click', () => this.startGame());
    this.#view.pauseButton.addEventListener('click', () => this.#togglePause());
    document.addEventListener('keydown', event => this.#handleKeyDown(event));

    this.#view.directionButtons.forEach(button => {
      button.addEventListener('click', () => {
        this.#model.setDirection(button.dataset.direction);
      });
    });

    this.#view.render(this.#model.getState());
    this.#view.setPauseEnabled(false);
  }

  startGame() {
    if (this.#animationId !== null) {
      cancelAnimationFrame(this.#animationId);
      this.#animationId = null;
    }

    this.#model.reset();
    this.#paused = false;
    this.#lastMoveTime = 0;
    this.#accumulator = 0;

    this.#view.hideOverlay();
    this.#view.setPauseEnabled(true);
    this.#view.setPauseButtonText('Пауза');
    this.#view.render(this.#model.getState());

    this.#animationId = requestAnimationFrame(time => this.#gameLoop(time));
  }

  #gameLoop(currentTime) {
    if (this.#paused) return;

    if (this.#lastMoveTime === 0) this.#lastMoveTime = currentTime;
    const deltaTime = Math.min(currentTime - this.#lastMoveTime, 250);
    this.#lastMoveTime = currentTime;
    this.#accumulator += deltaTime;

    while (this.#accumulator >= MOVE_INTERVAL) {
      this.#model.update();
      this.#accumulator -= MOVE_INTERVAL;

      if (this.#model.getState().gameOver) break;
    }

    const state = this.#model.getState();
    this.#view.render(state);

    if (state.gameOver) {
      this.#finishGame(state.score, !state.apple);
      return;
    }

    this.#animationId = requestAnimationFrame(time => this.#gameLoop(time));
  }

  #finishGame(score, won) {
    if (this.#animationId !== null) {
      cancelAnimationFrame(this.#animationId);
      this.#animationId = null;
    }

    this.#view.setPauseEnabled(false);
    this.#view.showOverlay(
      won ? 'Победа!' : 'Игра окончена',
      won ? `Ты заполнил всё поле. Итоговый счёт: ${score}.` : `Твой итоговый счёт: ${score}.`,
      'Начать заново'
    );
  }

  #togglePause() {
    const state = this.#model.getState();
    if (state.gameOver) return;

    this.#paused = !this.#paused;

    if (this.#paused) {
      if (this.#animationId !== null) cancelAnimationFrame(this.#animationId);
      this.#animationId = null;
      this.#view.setPauseButtonText('Продолжить');
      this.#view.showOverlay('Пауза', 'Нажми «Продолжить» или клавишу пробела.', 'Начать заново');
    } else {
      this.#view.hideOverlay();
      this.#view.setPauseButtonText('Пауза');
      this.#lastMoveTime = 0;
      this.#accumulator = 0;
      this.#animationId = requestAnimationFrame(time => this.#gameLoop(time));
    }
  }

  #handleKeyDown(event) {
    const keyMap = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right'
    };

    if (keyMap[event.key]) {
      event.preventDefault();
      this.#model.setDirection(keyMap[event.key]);
    } else if (event.key === ' ' && !this.#model.getState().gameOver) {
      event.preventDefault();
      this.#togglePause();
    }
  }
}

// Точка входа приложения. Переменные находятся в области видимости ES-модуля.
const model = new GameModel();
const view = new GameView();
new GameController(model, view);
