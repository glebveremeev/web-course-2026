
// MODEL: состояние игры и правила её работы.

const CELL_COUNT = 20;

const DIRECTIONS = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 })
});

export class GameModel {
  #snake = [];
  #direction = DIRECTIONS.right;
  #nextDirection = DIRECTIONS.right;
  #apple = null;
  #score = 0;
  #gameOver = true;
  #lives = 3;

  constructor() {
    this.reset();
    this.#gameOver = true;
  }

  reset() {
    this.#snake = [
      { x: 6, y: 10 },
      { x: 5, y: 10 },
      { x: 4, y: 10 }
    ];

    this.#direction = DIRECTIONS.right;
    this.#nextDirection = DIRECTIONS.right;
    this.#score = 0;
    this.#lives = 3;
    this.#gameOver = false;
    this.#apple = this.#spawnApple();
  }

  getState() {
    return {
      snake: this.#snake.map(segment => ({ ...segment })),
      direction: { ...this.#direction },
      apple: this.#apple ? { ...this.#apple } : null,
      score: this.#score,
      gameOver: this.#gameOver,
      lives: this.#lives
    };
  }

  setDirection(directionName) {
    const newDirection = DIRECTIONS[directionName];
    if (!newDirection || this.#gameOver) return;

    const isOpposite =
      this.#direction.x + newDirection.x === 0 &&
      this.#direction.y + newDirection.y === 0;

    if (!isOpposite) {
      this.#nextDirection = newDirection;
    }
  }

  update() {
    if (this.#gameOver) return;

    this.#direction = this.#nextDirection;

    const newHead = {
      x: this.#snake[0].x + this.#direction.x,
      y: this.#snake[0].y + this.#direction.y
    };

    const willEat = Boolean(
      this.#apple &&
      newHead.x === this.#apple.x &&
      newHead.y === this.#apple.y
    );

    // Столкновение со стеной.
    if (
      newHead.x < 0 || newHead.x >= CELL_COUNT ||
      newHead.y < 0 || newHead.y >= CELL_COUNT
    ) {
      if (this.#lives > 0) {
        this.#lives -= 1;
        this.#snake.reverse();

        this.#direction = {
          x: -this.#direction.x,
          y: -this.#direction.y
        };

        this.#nextDirection = this.#direction;
        return;
      }

      this.#gameOver = true;
      return;
    }

    // Столкновение с собственным телом.
    if (this.#checkCollision(newHead, willEat)) {
      this.#gameOver = true;
      return;
    }

    this.#snake.unshift(newHead);

    if (willEat) {
      this.#score += 1;
      this.#apple = this.#spawnApple();

      if (!this.#apple) {
        this.#gameOver = true;
      }
    } else {
      this.#snake.pop();
    }
  }

  #checkCollision(head, willEat) {
    const body = willEat
      ? this.#snake
      : this.#snake.slice(0, -1);

    return body.some(
      part => part.x === head.x && part.y === head.y
    );
  }

  #spawnApple() {
    const freeCells = [];

    for (let y = 0; y < CELL_COUNT; y += 1) {
      for (let x = 0; x < CELL_COUNT; x += 1) {
        const occupied = this.#snake.some(
          part => part.x === x && part.y === y
        );

        if (!occupied) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length === 0) return null;

    return freeCells[
      Math.floor(Math.random() * freeCells.length)
    ];
  }
}
