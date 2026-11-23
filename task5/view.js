
export const pads = document.querySelectorAll('.pad');

export const startBtn = document.querySelector('#start-btn');

const levelElement = document.querySelector('#level');
const bestElement = document.querySelector('#best');
const messageElement = document.querySelector('#message');

export function showMessage(message, type = '') {
    messageElement.textContent = message;
    messageElement.className = `message ${type}`;
}

export function updateLevel(level) {
    levelElement.textContent = level;
}

export function updateBest(best) {
    bestElement.textContent = best;
}

export function setPadActive(index, active) {
    pads[index].classList.toggle('active', active);
}

export function clearAllPads() {
    pads.forEach(pad => pad.classList.remove('active'));
}

export function enablePads(enabled) {
    pads.forEach(pad => pad.disabled = !enabled);
}

export function disableStartBtn(disabled, text) {
    startBtn.disabled = disabled;
    startBtn.textContent = text;
}
