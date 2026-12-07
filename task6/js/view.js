// VIEW: отображение состояния игры. Не изменяет игровую логику.

export class GameView {
  #canvas;
  #ctx;
  #scoreElement;
  #overlay;
  #overlayTitle;
  #overlayText;
  #restartButton;
  #pauseButton;
#livesElement;

  constructor() {
    this.#canvas = document.querySelector('#game-canvas');
    this.#ctx = this.#canvas.getContext('2d');
    this.#scoreElement = document.querySelector('#score');
    this.#overlay = document.querySelector('#overlay');
    this.#overlayTitle = document.querySelector('#overlay-title');
    this.#overlayText = document.querySelector('#overlay-text');
    this.#restartButton = document.querySelector('#restart-button');
    this.#pauseButton = document.querySelector('#pause-button');
this.#livesElement = document.querySelector('#lives');
  }

  get canvasSize() {
    return this.#canvas.width;
  }

  get restartButton() {
    return this.#restartButton;
  }

  get pauseButton() {
    return this.#pauseButton;
  }

  get directionButtons() {
    return document.querySelectorAll('[data-direction]');
  }

  render(state) {
    const ctx = this.#ctx;
    const cellSize = this.#canvas.width / 20;

    ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    ctx.fillStyle = '#121c2a';
    ctx.fillRect(0, 0, this.#canvas.width, this.#canvas.height);

    this.#drawGrid(ctx, cellSize);
    this.#drawApple(ctx, state.apple, cellSize);
    this.#drawSnake(ctx, state.snake, state.direction, cellSize);
    this.#scoreElement.textContent = state.score;
this.#livesElement.textContent =
  'Жизни: ' + '❤️'.repeat(state.lives) + '🖤'.repeat(3 - state.lives);
  }

  #drawGrid(ctx, cellSize) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 20; i += 1) {
      const position = i * cellSize;
      ctx.beginPath();
      ctx.moveTo(position, 0);
      ctx.lineTo(position, this.#canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, position);
      ctx.lineTo(this.#canvas.width, position);
      ctx.stroke();
    }
  }

  #drawApple(ctx, apple, cellSize) {
    if (!apple) return;

    const centerX = apple.x * cellSize + cellSize / 2;
    const centerY = apple.y * cellSize + cellSize / 2;

    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(centerX, centerY, cellSize * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#86efac';
    ctx.fillRect(centerX + 2, centerY - 10, 3, 6);
  }

  #drawSnake(ctx, snake, direction, cellSize) {
    snake.forEach((segment, index) => {
      const inset = 2;
      ctx.fillStyle = index === 0 ? '#a7f3d0' : '#34d399';
      this.#roundedRect(
        ctx,
        segment.x * cellSize + inset,
        segment.y * cellSize + inset,
        cellSize - inset * 2,
        cellSize - inset * 2,
        5
      );
    });

    this.#drawSnakeEyes(ctx, snake[0], direction, cellSize);
  }

  #drawSnakeEyes(ctx, head, direction, cellSize) {
    const centerX = head.x * cellSize + cellSize / 2;
    const centerY = head.y * cellSize + cellSize / 2;
    let eyes;

    if (direction.x === 1) eyes = [[5, -4], [5, 4]];
    else if (direction.x === -1) eyes = [[-5, -4], [-5, 4]];
    else if (direction.y === -1) eyes = [[-4, -5], [4, -5]];
    else eyes = [[-4, 5], [4, 5]];

    ctx.fillStyle = '#12352b';
    eyes.forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(centerX + dx, centerY + dy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  #roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  showOverlay(title, message, buttonText) {
    this.#overlayTitle.textContent = title;
    this.#overlayText.textContent = message;
    this.#restartButton.textContent = buttonText;
    this.#overlay.classList.remove('hidden');
  }

  hideOverlay() {
    this.#overlay.classList.add('hidden');
  }

  setPauseEnabled(enabled) {
    this.#pauseButton.disabled = !enabled;
  }

  setPauseButtonText(text) {
    this.#pauseButton.textContent = text;
  }
}
