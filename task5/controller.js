import {
    CONFIG,
    state,
    resetState,
    getRandomIndex,
    clearTimeouts,
    schedule
} from './model.js';

import {
    pads,
    startBtn,
    showMessage,
    updateLevel,
    updateBest,
    setPadActive,
    clearAllPads,
    enablePads,
    disableStartBtn
} from './view.js';

function showSequence() {
    state.isShowing = true;
    state.isWaiting = false;
    state.playerIndex = 0;

    let i = 0;

    function next() {
        if (i >= state.sequence.length) {
            state.isShowing = false;
            state.isWaiting = true;
            return;
        }

       const index = state.sequence[i];
setPadActive(index, true);

const frequencies = [330, 260, 390, 520];
playBeep(frequencies[index]);

        schedule(() => {
            setPadActive(index, false);

            i++;
            schedule(next, CONFIG.BETWEEN_DELAY);
        }, CONFIG.ACTIVE_DURATION);
    }

    schedule(next, CONFIG.SHOW_DELAY);
}

let audioContext;

function playBeep(frequency = 440) {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.12, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.18
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.18);
}

function handlePadClick(e) {
    if (!state.isWaiting || state.isShowing || state.isGameOver) return;

    const pad = e.currentTarget;
    const index = Number(pad.dataset.index);
    const frequencies = [330, 260, 390, 520];
    playBeep(frequencies[index]);
    setPadActive(index, true);
    schedule(() => setPadActive(index, false), CONFIG.ACTIVE_DURATION);

    if (index === state.sequence[state.playerIndex]) {
        state.playerIndex++;

        if (state.playerIndex === state.sequence.length) {
            state.isWaiting = false;
            state.level++;
            updateLevel(state.level);

            if (state.level > state.best) {
                state.best = state.level;
                updateBest(state.best);
            }

            showMessage('Верно! Следующий раунд...');

            schedule(nextRound, CONFIG.ROUND_DELAY);
        }
    } else {
        endGame();
    }
}

function nextRound() {
    state.sequence.push(getRandomIndex());
    showSequence();
}

function endGame() {
    state.isGameOver = true;
    state.isWaiting = false;
    state.isShowing = false;
    clearTimeouts();

    clearAllPads();
    enablePads(false);

    showMessage(`Вы дошли до уровня ${state.level}`, 'error');

    disableStartBtn(false, 'Заново');
}

export function startGame() {
    clearTimeouts();

    resetState();

    updateLevel(state.level);
    showMessage('Смотри внимательно...');

    clearAllPads();
    enablePads(true);
    disableStartBtn(true, 'Начать игру');

    state.sequence.push(getRandomIndex());
    showSequence();
}

export function bindEvents() {
    pads.forEach(pad => {
        pad.addEventListener('click', handlePadClick);
    });

    startBtn.addEventListener('click', startGame);
}