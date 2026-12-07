'use strict';

// Размер игрового поля: 20 клеток по 20 пикселей.
const canvas = document.querySelector('#game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.querySelector('#score');
const overlay = document.querySelector('#overlay');
const overlayTitle = document.querySelector('#overlay-title');
const overlayText = document.querySelector('#overlay-text');
const restartButton = document.querySelector('#restart-button');
const pauseButton = document.querySelector('#pause-button');

const CELL_SIZE = 20;
const CELL_COUNT = canvas.width / CELL_SIZE;
const MOVE_INTERVAL = 145;

const DIRECTIONS = {
  up:    { x: 0, y: -1 },
  down:  { x: 0, y: 1 },
  left:  { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

let snake;
let direction;
let nextDirection;
let apple;
let score;
let gameOver;
let paused;
let animationId = null;
let lastMoveTime = 0;
let accumulator = 0;

// Создаёт начальное состояние игры.
function resetGame() {
  snake = [
    { x: 6, y: 10 },
    { x: 5, y: 10 },
    { x: 4, y: 10 }
  ];
  direction = DIRECTIONS.right;
  nextDirection = DIRECTIONS.right;
  score = 0;
  gameOver = false;
  paused = false;
  accumulator = 0;
  lastMoveTime = 0;
  scoreElement.textContent = score;
  apple = spawnApple();

  overlay.classList.add('hidden');
  pauseButton.disabled = false;
  pauseButton.textContent = 'Пауза';
  draw();
}

// Возвращает случайную свободную клетку.
function spawnApple() {
  const freeCells = [];

  for (let y = 0; y < CELL_COUNT; y += 1) {
    for (let x = 0; x < CELL_COUNT; x += 1) {
      const occupied = snake.some(segment => segment.x === x && segment.y === y);
      if (!occupied) freeCells.push({ x, y });
    }
  }

  if (freeCells.length === 0) {
    finishGame(true);
    return null;
  }

  return freeCells[Math.floor(Math.random() * freeCells.length)];
}

// Проверяет столкновение с границами и телом змейки.
function checkCollision(head, willEat) {
  if (
    head.x < 0 || head.x >= CELL_COUNT ||
    head.y < 0 || head.y >= CELL_COUNT
  ) {
    return true;
  }

  // Если яблоко не съедается, хвост сдвинется и его клетку можно занять.
  const bodyToCheck = willEat ? snake : snake.slice(0, -1);
  return bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y);
}

// Передвигает змейку на одну клетку и обрабатывает яблоко.
function moveSnake() {
  direction = nextDirection;
  const newHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };
  const willEat = apple && newHead.x === apple.x && newHead.y === apple.y;

  if (checkCollision(newHead, willEat)) {
    finishGame(false);
    return;
  }

  snake.unshift(newHead);

  if (willEat) {
    score += 1;
    scoreElement.textContent = score;
    apple = spawnApple();
  } else {
    snake.pop();
  }
}

// Обновляет состояние игры. Вызывается с постоянным временным шагом.
function update() {
  moveSnake();
}

// Рисует сетку, яблоко и все сегменты змейки.
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#121c2a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawApple();

  snake.forEach((segment, index) => {
    const inset = 2;
    ctx.fillStyle = index === 0 ? '#a7f3d0' : '#34d399';
    roundedRect(
      segment.x * CELL_SIZE + inset,
      segment.y * CELL_SIZE + inset,
      CELL_SIZE - inset * 2,
      CELL_SIZE - inset * 2,
      5
    );
  });

  // Глаза на голове показывают направление движения.
  drawSnakeEyes();
}

function drawGrid() {
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= CELL_COUNT; i += 1) {
    const position = i * CELL_SIZE;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }
}

function drawApple() {
  if (!apple) return;
  const centerX = apple.x * CELL_SIZE + CELL_SIZE / 2;
  const centerY = apple.y * CELL_SIZE + CELL_SIZE / 2;
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(centerX, centerY, CELL_SIZE * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#86efac';
  ctx.fillRect(centerX + 2, centerY - 10, 3, 6);
}

function drawSnakeEyes() {
  const head = snake[0];
  const centerX = head.x * CELL_SIZE + CELL_SIZE / 2;
  const centerY = head.y * CELL_SIZE + CELL_SIZE / 2;
  let eyes;

  if (direction === DIRECTIONS.right) eyes = [[5, -4], [5, 4]];
  else if (direction === DIRECTIONS.left) eyes = [[-5, -4], [-5, 4]];
  else if (direction === DIRECTIONS.up) eyes = [[-4, -5], [4, -5]];
  else eyes = [[-4, 5], [4, 5]];

  ctx.fillStyle = '#12352b';
  eyes.forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(centerX + dx, centerY + dy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Вспомогательная функция для прямоугольников со скруглением.
function roundedRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

// Игровой цикл. Движение привязано ко времени, а не к FPS экрана.
function gameLoop(currentTime) {
  if (gameOver || paused) return;

  if (lastMoveTime === 0) lastMoveTime = currentTime;
  const deltaTime = Math.min(currentTime - lastMoveTime, 250);
  lastMoveTime = currentTime;
  accumulator += deltaTime;

  while (accumulator >= MOVE_INTERVAL && !gameOver) {
    update();
    accumulator -= MOVE_INTERVAL;
  }

  draw();

  if (!gameOver && !paused) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// Завершает игру и отменяет запланированный кадр.
function finishGame(won) {
  gameOver = true;
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  pauseButton.disabled = true;
  overlayTitle.textContent = won ? 'Победа!' : 'Игра окончена';
  overlayText.textContent = won
    ? `Ты заполнил всё поле. Итоговый счёт: ${score}.`
    : `Твой итоговый счёт: ${score}.`;
  restartButton.textContent = 'Начать заново';
  overlay.classList.remove('hidden');
  draw();
}

// Меняет направление, не позволяя развернуться на 180 градусов.
function changeDirection(newDirection) {
  if (gameOver || paused) return;

  const opposite =
    direction.x + newDirection.x === 0 &&
    direction.y + newDirection.y === 0;

  if (!opposite) nextDirection = newDirection;
}

function handleKeyDown(event) {
  const keyDirections = {
    ArrowUp: DIRECTIONS.up,
    ArrowDown: DIRECTIONS.down,
    ArrowLeft: DIRECTIONS.left,
    ArrowRight: DIRECTIONS.right
  };

  if (keyDirections[event.key]) {
    event.preventDefault();
    changeDirection(keyDirections[event.key]);
  } else if (event.key === ' ' && !gameOver) {
    event.preventDefault();
    togglePause();
  }
}

function togglePause() {
  if (gameOver) return;

  paused = !paused;
  pauseButton.textContent = paused ? 'Продолжить' : 'Пауза';

  if (paused) {
    if (animationId !== null) cancelAnimationFrame(animationId);
    animationId = null;
    overlayTitle.textContent = 'Пауза';
    overlayText.textContent = 'Нажми «Продолжить» или клавишу пробела.';
    restartButton.textContent = 'Начать заново';
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
    lastMoveTime = 0;
    accumulator = 0;
    animationId = requestAnimationFrame(gameLoop);
  }
}

function startGame() {
  if (animationId !== null) cancelAnimationFrame(animationId);
  animationId = null;
  resetGame();
  animationId = requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', handleKeyDown);
restartButton.addEventListener('click', startGame);
pauseButton.addEventListener('click', togglePause);

document.querySelectorAll('[data-direction]').forEach(button => {
  button.addEventListener('click', () => {
    changeDirection(DIRECTIONS[button.dataset.direction]);
  });
});

// Начальный экран.
snake = [
  { x: 6, y: 10 },
  { x: 5, y: 10 },
  { x: 4, y: 10 }
];
direction = DIRECTIONS.right;
nextDirection = DIRECTIONS.right;
score = 0;
gameOver = false;
paused = false;
apple = spawnApple();
draw();
