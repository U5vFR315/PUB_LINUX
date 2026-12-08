'use strict';

// LPIC-1 Exam Simulator — browser-side application logic.
// No frameworks, server-side scoring or external libraries are required.
// Questions and answer keys are public JSON; this is a learning tool, not a secure exam.

// -----------------------------------------------------------------------------
// 01. Application state and exam metadata
// -----------------------------------------------------------------------------
const app = document.getElementById('app');
const themeButton = document.getElementById('theme');
let KEY;
let catalog = [];
// Stable, versioned key: each of the ten exams has an independent saved attempt.
const storageKey = id => `pub-linux:lpic:${id}:v1`;
const topics = {
    '101': 'System Architecture',
    '102': 'Linux Installation and Package Management',
    '103': 'GNU and Unix Commands',
    '104': 'Devices, Linux Filesystems and FHS',
    '105': 'Shells and Shell Scripting',
    '106': 'User Interfaces and Desktops',
    '107': 'Administrative Tasks',
    '108': 'Essential System Services',
    '109': 'Networking Fundamentals',
    '110': 'Security'
};
let exam, state, timer, reviewFilter = 'all';
let storageOK = true;

// -----------------------------------------------------------------------------
// 02. Local storage and theme
// -----------------------------------------------------------------------------
// Read browser storage safely; private browsing or storage restrictions may block it.
function read(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        storageOK = false;
        return null;
    }
}

// Keep progress locally. Storage failures must not interrupt an active exam.
function write(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        storageOK = false;
    }
}

// Delete only the selected storage entry, not unrelated browser data.
function remove(key) {
    try {
        localStorage.removeItem(key);
    } catch {
        storageOK = false;
    }
}

// Apply the CSS theme and remember the choice across visits.
function setTheme(value) {
    document.documentElement.dataset.theme = value;
    themeButton.textContent = value === 'light' ? 'Dark mode' : 'Light mode';
    write('pub-linux:lpic:theme', value);
}
setTheme(read('pub-linux:lpic:theme') === 'light' ? 'light' : 'dark');
themeButton.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'));

// -----------------------------------------------------------------------------
// 03. Safe rendering and answer helpers
// -----------------------------------------------------------------------------
// Escape text before inserting it into HTML to prevent accidental markup or injection.
function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

// Render backtick-delimited commands as code while escaping all question text.
function inline(s) {
    return String(s)
        .split(/(`[^`\n]+`)/g)
        .map(x => x.startsWith('`') && x.endsWith('`') && x.length > 1
            ? `<code>${esc(x.slice(1, -1))}</code>`
            : esc(x))
        .join('');
}

// Persist the active attempt under its exam-specific key.
function save() {
    if (state) {
        write(KEY, JSON.stringify(state));
    }
}

// Treat empty text and empty selection arrays as unanswered.
function answered(q) {
    const a = state.answers[q.id];
    return q.type === 'text' ? typeof a === 'string' && a.trim() !== '' : Array.isArray(a) && a.length > 0;
}

// Award one point for an exact accepted text value or the complete set of correct options.
// Option order does not matter; partial multiple-response answers receive no credit.
function correct(q) {
    const a = state.answers[q.id];
    if (!answered(q)) {
        return false;
    }
    if (q.type === 'text') {
        return q.correct.includes(a.trim());
    }
    return [...a].sort().join(',') === [...q.correct].sort().join(',');
}

// Practice answers become locked after the learner requests feedback.
function checked(q) {
    return !!state.checked[q.id];
}

// Derive progress and score from the same answer-checking functions.
function counts() {
    return {
        answered: exam.questions.filter(answered).length,
        flagged: exam.questions.filter(q => state.flags[q.id]).length,
        correct: exam.questions.filter(correct).length
    };
}

// Format the learner response or official practice solution for the review screen.
function getAnswer(q, solution = false) {
    if (solution && q.type === 'text') {
        return `<code>${esc(q.correct[0])}</code>${q.correct.length > 1 ? ` <span class="muted">(also accepts ${q.correct.slice(1).map(a => `<code>${esc(a)}</code>`).join(', ')})</span>` : ''}`;
    }
    if (!solution && !answered(q)) {
        return '<span class="empty">Unanswered</span>';
    }
    if (q.type === 'text') {
        return `<code>${esc(state.answers[q.id])}</code>`;
    }
    const a = solution ? q.correct : state.answers[q.id];
    return q.options.filter(o => a.includes(o.id)).map(o => `${o.id}. ${inline(o.text)}`).join('<br>');
}

// Attach a click handler only if its control exists in the current view.
function bind(id, fn) {
    document.getElementById(id)?.addEventListener('click', fn);
}

// Return the viewport to the top when switching screens.
function scrollTop() {
    window.scrollTo(0, 0);
}

// -----------------------------------------------------------------------------
// 04. Attempt restoration and mode selection
// -----------------------------------------------------------------------------
// Validate saved state before resuming so stale or malformed data is rejected.
function restore() {
    try {
        const s = JSON.parse(read(KEY));
        if (
            !s || s.version !== 1
            || !['practice', 'exam'].includes(s.mode)
            || !Number.isInteger(s.index)
            || s.index < 0 || s.index >= exam.questions.length
            || !s.answers || !s.flags || !s.checked
            || !Number.isFinite(s.startedAt)
            || (s.mode === 'exam' && !Number.isFinite(s.deadline))
        ) {
            return null;
        }
        for (const q of exam.questions) {
            const a = s.answers[q.id];
            if (a === undefined) {
                continue;
            }
            if (q.type === 'text' && typeof a !== 'string') {
                return null;
            }
            if (q.type !== 'text' && (
                !Array.isArray(a)
                || new Set(a).size !== a.length
                || a.some(x => !q.options.some(o => o.id === x))
                || (q.type === 'single' && a.length > 1)
            )) {
                return null;
            }
        }
        return s;
    } catch {
        return null;
    }
}

// Display mode selection and resume/discard controls for the selected mock exam.
function home() {
    clearInterval(timer);
    // The saved-attempt panel is shown only when this exam has local progress.
    const savedAttempt = state ? `
        <div class="notice">
            ${state.finished
                ? 'A completed attempt is saved.'
                : `Saved ${state.mode} attempt · ${counts().answered}/60 answered. ${state.mode === 'exam' ? 'The timer continues while away.' : ''}`}
            <div class="button-group" style="margin-top:10px">
                <button id="resume">${state.finished ? 'View saved results' : 'Resume attempt'}</button>
                <button id="discard">Discard saved attempt</button>
            </div>
        </div>` : '';

    app.innerHTML = `
        <section class="panel home stack">
            <p class="eyebrow">Certification preparation</p>
            <div class="row">
                <h1>LPIC-1 Exam Simulator</h1>
                <button id="all-exams" class="quiet">← All exams</button>
            </div>
            <p class="muted">${esc(exam.title)} · Version 5.0</p>
            <div class="meta">
                <span>60 questions</span>
                <span>90 minutes (Exam Mode)</span>
                <span>${new Set(exam.questions.map(q => q.objective)).size} objectives</span>
            </div>
            <hr class="divider">
            <div class="modes">
                <section class="mode">
                    <h2>Practice Mode</h2>
                    <p class="muted">Learn at your own pace. Check each answer, see the explanation, and review missed questions. No time limit.</p>
                    <button id="start-practice">Start practice</button>
                </section>
                <section class="mode">
                    <h2>Exam Mode</h2>
                    <p class="muted">Simulate a full exam. Answer or flag questions, navigate freely, then receive your score. No feedback before submission.</p>
                    <button class="primary" id="start-exam">Start exam</button>
                </section>
            </div>
            ${savedAttempt}
            <p class="muted">Single choice, multiple response and fill in the blank. One point per fully correct answer. Scores are practice percentages, not official LPI scores.</p>
            ${!storageOK ? '<p class="warn">Browser storage is unavailable. Progress will not survive a reload.</p>' : ''}
        </section>`;
    bind('all-exams', catalogHome);
    bind('start-practice', () => start('practice'));
    bind('start-exam', () => start('exam'));
    bind('resume', () => state.finished ? results() : renderExam());
    bind('discard', () => {
        if (confirm('Delete this saved attempt?')) {
            remove(KEY);
            state = null;
            home();
        }
    });
    scrollTop();
}

// Create a fresh attempt. A timed exam uses an absolute deadline, not a decrementing counter.
function start(mode) {
    if (state && !confirm('Start a new attempt? The existing saved attempt will be replaced.')) {
        return;
    }
    const now = Date.now();

    // Keep this version and field layout compatible with previously saved attempts.
    state = {
        version: 1,
        mode,
        index: 0,
        answers: {},
        flags: {},
        checked: {},
        startedAt: now,
        deadline: mode === 'exam' ? now + exam.minutes * 60000 : null,
        finished: false,
        finishedAt: null,
        reason: null
    };
    save();
    renderExam();
}

// -----------------------------------------------------------------------------
// 05. Question navigation and interaction
// -----------------------------------------------------------------------------
// Prevent changes to finished exams or checked practice questions; save every response.
function setAnswer(q, a) {
    if (state.finished || checked(q)) {
        return;
    }
    state.answers[q.id] = a;
    save();
    updateStatus();
}

// Refresh the progress bar and navigator without rebuilding the active input.
function updateStatus() {
    const c = counts();
    const q = exam.questions[state.index];
    document.getElementById('answered-count').textContent = `${c.answered} / 60 answered`;
    document.getElementById('progress-fill').style.width = `${c.answered / 60 * 100}%`;
    document.getElementById('progress').setAttribute('aria-valuenow', c.answered);
    document.getElementById('flag-count').textContent = `${c.flagged} flagged`;
    const nav = document.getElementById('nav-grid');
    if (nav) {
        for (const x of exam.questions) {
            const b = nav.querySelector(`[data-q="${x.id}"]`);
            b.classList.toggle('answered', answered(x));
            b.classList.toggle('flagged', !!state.flags[x.id]);
            b.setAttribute('aria-label', `Question ${x.id}, ${answered(x) ? 'answered' : 'unanswered'}${state.flags[x.id] ? ', flagged' : ''}`);
        }
    }
    const check = document.getElementById('check');
    if (check) {
        check.disabled = !answered(q);
    }
}

// Clamp the question index to the valid range and persist the navigation position.
function goto(i) {
    state.index = Math.max(0, Math.min(exam.questions.length - 1, i));
    save();
    renderExam();
    scrollTop();
    document.getElementById('question-title')?.focus({ preventScroll: true });
}

// Render the current question and wire its controls. An expired exam is submitted first.
function renderExam() {
    if (state.finished) {
        return results();
    }
    if (state.mode === 'exam' && Date.now() >= state.deadline) {
        return finish('timeout');
    }
    clearInterval(timer);
    const q = exam.questions[state.index];
    const a = state.answers[q.id];
    const locked = checked(q);
    const n = state.index + 1;
    // Use native inputs: radio buttons for one answer, checkboxes for several,
    // and a text input for command names, paths and other exact values.
    const response = q.type === 'text' ? `
        <label class="muted" for="free-answer">Your answer (case-sensitive)</label>
        <input
            id="free-answer"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="Enter the requested value"
            value="${esc(a || '')}"
            ${locked ? 'disabled' : ''}
        >` : `
        <fieldset class="choices" aria-label="Answer options">
            <legend class="sr-only">Answer options</legend>
            ${q.options.map(o => `
                <label class="choice ${locked ? (q.correct.includes(o.id) ? 'correct' : (a || []).includes(o.id) ? 'incorrect' : '') : ''}">
                    <input
                        type="${q.type === 'single' ? 'radio' : 'checkbox'}"
                        name="answer"
                        value="${o.id}"
                        ${(a || []).includes(o.id) ? 'checked' : ''}
                        ${locked ? 'disabled' : ''}
                    >
                    <span><span class="letter">${o.id}.</span> ${inline(o.text)}</span>
                </label>`).join('')}
        </fieldset>`;
    // Only practice mode reveals solutions during an attempt.
    const feedback = state.mode === 'practice'
        ? (locked ? `
            <section class="feedback ${correct(q) ? 'good-border' : 'bad-border'}">
                <strong class="${correct(q) ? 'good' : 'bad'}">${correct(q) ? 'Correct answer' : 'Incorrect answer'}</strong>
                <div><strong>Correct:</strong><br>${getAnswer(q, true)}</div>
                <p>${inline(q.explanation)}</p>
                <p class="muted">Objective ${esc(q.objective)}</p>
            </section>` : `<button id="check" class="primary">Check answer</button>`)
        : '';

    app.innerHTML = `
        <div class="exam-top stack">
            <div class="row">
                <div>
                    <p class="eyebrow">${state.mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}</p>
                    <h1>${esc(exam.title)}</h1>
                </div>
                <div class="timer" id="clock" role="timer" aria-label="Time remaining">${state.mode === 'exam' ? '90:00' : 'Untimed'}</div>
            </div>
            <div class="row muted">
                <span id="answered-count"></span>
                <span id="flag-count"></span>
            </div>
            <div class="progress" id="progress" role="progressbar" aria-label="Questions answered" aria-valuemin="0" aria-valuemax="60" aria-valuenow="0">
                <span id="progress-fill" style="width:0%"></span>
            </div>
        </div>
        <div class="exam-layout">
            <section class="panel stack" aria-labelledby="question-title">
                <div class="row">
                    <p class="eyebrow" id="question-title" tabindex="-1">Question ${String(n).padStart(2, '0')} / 60 · ${q.type === 'text' ? 'Fill in the blank' : q.type === 'single' ? 'Single choice' : `Choose ${q.correct.length} answers`}</p>
                    <button
                        id="flag"
                        class="quiet ${state.flags[q.id] ? 'flag-active' : ''}"
                        aria-pressed="${!!state.flags[q.id]}"
                    >${state.flags[q.id] ? '★ Flagged' : '☆ Flag for review'}</button>
                </div>
                <div class="question">${inline(q.question)}</div>
                <div class="stack">${response}</div>
                ${feedback}
                <hr class="divider">
                <div class="row">
                    <button id="prev" ${n === 1 ? 'disabled' : ''}>← Previous</button>
                    <div class="button-group">
                        <button id="clear" ${locked ? 'disabled' : ''}>Clear</button>
                        ${n < 60
                            ? '<button id="next" class="primary">Next →</button>'
                            : '<button id="last-finish" class="primary">Finish</button>'}
                    </div>
                </div>
            </section>
            <aside class="panel stack">
                <h2>Question navigator</h2>
                <div class="nav-grid" id="nav-grid">
                    ${exam.questions.map(x => `
                        <button
                            data-q="${x.id}"
                            class="${x.id === q.id ? 'current' : ''}"
                            ${x.id === q.id ? 'aria-current="step"' : ''}
                        >${String(x.id).padStart(2, '0')}</button>`).join('')}
                </div>
                <p class="legend">Blue: answered · Dot: flagged · Outline: current</p>
                <button class="primary" id="finish">${state.mode === 'exam' ? 'Submit exam' : 'Finish practice'}</button>
                <button id="leave" class="quiet">Save and return to menu</button>
            </aside>
        </div>`;

    // Rebind controls after replacing the view; the old DOM nodes are gone.
    if (q.type === 'text') {
        document.getElementById('free-answer').addEventListener('input', e => setAnswer(q, e.target.value));
    } else {
        app.querySelectorAll('input[name=answer]').forEach(x => {
            x.addEventListener('change', () => setAnswer(
                q,
                [...app.querySelectorAll('input[name=answer]:checked')].map(i => i.value)
            ));
        });
    }
    bind('prev', () => goto(state.index - 1));
    bind('next', () => goto(state.index + 1));
    bind('clear', () => {
        delete state.answers[q.id];
        save();
        renderExam();
    });
    bind('flag', () => {
        state.flags[q.id] = !state.flags[q.id];
        save();
        const b = document.getElementById('flag');
        b.textContent = state.flags[q.id] ? '★ Flagged' : '☆ Flag for review';
        b.classList.toggle('flag-active', !!state.flags[q.id]);
        b.setAttribute('aria-pressed', String(!!state.flags[q.id]));
        updateStatus();
    });
    bind('check', () => {
        if (answered(q)) {
            state.checked[q.id] = true;
            save();
            renderExam();
        }
    });
    bind('finish', confirmFinish);
    bind('last-finish', confirmFinish);
    bind('leave', () => {
        save();
        home();
    });
    app.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => goto(Number(b.dataset.q) - 1)));
    updateStatus();
    if (state.mode === 'exam') {
        tick();
        if (!state.finished) {
            timer = setInterval(tick, 250);
        }
    }
}

// -----------------------------------------------------------------------------
// 06. Countdown and exam submission
// -----------------------------------------------------------------------------
// Calculate time remaining from the saved deadline; time continues even if the page is closed.
function tick() {
    if (!state || state.finished || state.mode !== 'exam') {
        return;
    }
    const left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    const clock = document.getElementById('clock');
    if (clock) {
        clock.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
        clock.classList.toggle('urgent', left <= 300);
    }
    if (left === 0) {
        finish('timeout');
    }
}

// Warn about unanswered and flagged questions before locking the attempt.
function confirmFinish() {
    const c = counts();
    if (confirm(`Finish this ${state.mode === 'exam' ? 'exam' : 'practice'} attempt? ${60 - c.answered} unanswered; ${c.flagged} flagged. Answers will be locked.`)) {
        finish('submitted');
    }
}

// Finalize once, save the completion reason and show the result screen.
function finish(reason) {
    clearInterval(timer);
    if (!state.finished) {
        state.finished = true;
        state.finishedAt = reason === 'timeout' ? state.deadline : Date.now();
        state.reason = reason;
        save();
    }
    reviewFilter = 'all';
    results();
    scrollTop();
}

// -----------------------------------------------------------------------------
// 07. Results and answer review
// -----------------------------------------------------------------------------
// Calculate the raw practice percentage and group performance by topic and objective.
function results() {
    clearInterval(timer);
    const c = counts();
    const pct = c.correct / 60 * 100;
    const wrong = c.answered - c.correct;
    const missing = 60 - c.answered;
    const duration = Math.max(0, Math.floor((state.finishedAt - state.startedAt) / 1000));
    const timestr = `${Math.floor(duration / 60)}m ${duration % 60}s`;
    // The numerator counts fully correct answers, not partially correct selections.
    const breakdown = Object.entries(topics).filter(([id]) => exam.questions.some(q => q.objective.startsWith(id + '.'))).map(([id, name]) => {
        const qs = exam.questions.filter(q => q.objective.startsWith(id + '.'));
        const n = qs.filter(correct).length;
        return `
            <div class="topic">
                <div class="row">
                    <span>${id} – ${esc(name)}</span>
                    <strong>${n}/${qs.length}</strong>
                </div>
                <div class="progress">
                    <span style="width:${n / qs.length * 100}%"></span>
                </div>
            </div>`;
    }).join('');
    const objRows = [...new Set(exam.questions.map(q => q.objective))].sort().map(id => {
        const qs = exam.questions.filter(q => q.objective === id);
        return `
            <div class="row muted">
                <span>Objective ${id}</span>
                <strong>${qs.filter(correct).length}/${qs.length}</strong>
            </div>`;
    }).join('');
    app.innerHTML = `
        <section class="panel results stack">
            <p class="eyebrow">${state.mode === 'exam' ? 'Exam Mode' : 'Practice Mode'} / Results</p>
            <h1>${esc(exam.title)}</h1>
            ${state.reason === 'timeout' ? '<div class="notice">Time expired. Your exam was submitted automatically.</div>' : ''}
            <div class="results-summary">
                <div>
                    <p class="muted">Raw practice score</p>
                    <div id="score" class="score ${pct >= 80 ? 'good' : pct < 70 ? 'bad' : 'warn'}">${pct.toFixed(1)}%</div>
                    <p>${c.correct} of 60 correct · ${timestr}</p>
                </div>
                <div class="stats">
                    <div class="stat">
                        <strong class="good">${c.correct}</strong>
                        <span class="muted">Correct</span>
                    </div>
                    <div class="stat">
                        <strong class="bad">${wrong}</strong>
                        <span class="muted">Incorrect</span>
                    </div>
                    <div class="stat">
                        <strong>${missing}</strong>
                        <span class="muted">Unanswered</span>
                    </div>
                </div>
            </div>
            <div class="notice">This is a practice percentage, not an official scaled LPI score. A personal training target of 80% or higher is suggested; it is not an official pass mark. Free-text scoring uses the listed exact answers (surrounding spaces ignored); review any equivalent alternatives manually.</div>
            <hr class="divider">
            <h2>Performance by topic</h2>
            ${breakdown}
            <details>
                <summary>Detailed objective breakdown</summary>
                <div class="stack">${objRows}</div>
            </details>
            <hr class="divider">
            <div class="row">
                <h2>Review your answers</h2>
                <div class="button-group" id="filters">
                    <button id="filter-all" aria-pressed="${reviewFilter === 'all'}" class="${reviewFilter === 'all' ? 'primary' : ''}">All (60)</button>
                    <button id="filter-missed" aria-pressed="${reviewFilter === 'missed'}" class="${reviewFilter === 'missed' ? 'primary' : ''}">Missed (${60 - c.correct})</button>
                </div>
            </div>
            <div id="review-list" class="review-list"></div>
            <hr class="divider">
            <div class="row">
                <button id="home">Back to menu</button>
                <button id="restart" class="primary">New attempt</button>
            </div>
        </section>`;
    renderReview();
    bind('filter-all', () => filter('all'));
    bind('filter-missed', () => filter('missed'));
    bind('home', home);
    bind('restart', () => start(state.mode));
}

// Switch between the complete review and missed/unanswered questions.
function filter(value) {
    reviewFilter = value;
    for (const v of ['all', 'missed']) {
        const b = document.getElementById(`filter-${v}`);
        b.classList.toggle('primary', v === value);
        b.setAttribute('aria-pressed', String(v === value));
    }
    renderReview();
}

// Show the learner response, correct answer and explanation after submission.
function renderReview() {
    document.getElementById('review-list').innerHTML = exam.questions
        .filter(q => reviewFilter === 'all' || !correct(q))
        .map(q => `
            <details class="result-row">
                <summary><span class="${correct(q) ? 'good' : answered(q) ? 'bad' : 'muted'}">${correct(q) ? '✓' : answered(q) ? '✗' : '–'}</span> Question ${String(q.id).padStart(2, '0')} <span class="muted">· ${esc(q.objective)}${state.flags[q.id] ? ' · Flagged' : ''}</span></summary>
                <div class="review-body">
                    <p class="question">${inline(q.question)}</p>
                    ${q.type === 'text' ? '' : `
                        <div class="stack">
                            ${q.options.map(o => `<div class="muted">${o.id}. ${inline(o.text)} ${q.correct.includes(o.id) ? '<span class="good">✓</span>' : ''}</div>`).join('')}
                        </div>`}
                    <p><strong>Your answer:</strong><br>${getAnswer(q)}</p>
                    <p><strong>Correct answer:</strong><br>${getAnswer(q, true)}</p>
                    <p>${inline(q.explanation)}</p>
                </div>
            </details>`)
        .join('') || '<p class="muted">No missed questions.</p>';
}

// -----------------------------------------------------------------------------
// 08. Exam catalog and independent attempts
// -----------------------------------------------------------------------------
// Summarize the saved state of each exam without changing the active attempt.
function attemptLabel(e) {
    try {
        const saved = JSON.parse(read(storageKey(e.id)));
        if (!saved || saved.version !== 1 || !saved.answers) {
            return 'Not started';
        }
        const n = e.questions.filter(q => {
            const a = saved.answers[q.id];
            return q.type === 'text' ? typeof a === 'string' && a.trim() !== '' : Array.isArray(a) && a.length > 0;
        }).length;
        if (saved.finished) {
            const c = e.questions.filter(q => {
                const a = saved.answers[q.id];
                return q.type === 'text' ? typeof a === 'string' && q.correct.includes(a.trim()) : Array.isArray(a) && a.slice().sort().join(',') === q.correct.slice().sort().join(',');
            }).length;
            return `Completed · ${c}/60 correct`;
        }
        if (saved.mode === 'exam' && Date.now() >= saved.deadline) {
            return `Time expired · ${n}/60 answered`;
        }
        return `Saved ${saved.mode} · ${n}/60 answered`;
    } catch {
        return 'Not started';
    }
}

// Display the ten-exam catalog and release the current exam from memory.
function catalogHome() {
    clearInterval(timer);
    exam = null;
    state = null;
    KEY = null;
    reviewFilter = 'all';
    // Build both exam groups from the JSON catalog rather than hard-coding ten buttons.
    const examGroups = ['101-500', '102-500'].map(code => `
        <section class="mode stack">
            <div>
                <h2>Exam ${code}</h2>
                <p class="muted">5 mock exams · 300 questions</p>
            </div>
            ${catalog.filter(e => e.id.startsWith(code + '-')).map(e => `
                <button class="exam-pick" data-exam="${esc(e.id)}">
                    <span>
                        <strong>Mock Exam ${esc(e.id.slice(-2))}</strong>
                        <small>${esc(attemptLabel(e))}</small>
                    </span>
                    <span aria-hidden="true">→</span>
                </button>`).join('')}
        </section>`).join('');

    app.innerHTML = `
        <section class="panel catalog stack">
            <p class="eyebrow">Certification preparation / Version 5.0</p>
            <h1>LPIC-1 Exam Simulator</h1>
            <p class="muted">Select a mock exam, then choose Practice Mode or Exam Mode.</p>
            <div class="meta">
                <span>10 mock exams</span>
                <span>600 questions</span>
                <span>90 minutes per timed exam</span>
            </div>
            <hr class="divider">
            <div class="catalog-grid">${examGroups}</div>
            <p class="muted">Independent practice exams. Each exam has its own locally saved attempt. No login, server-side storage or tracking.</p>
            ${!storageOK ? '<p class="warn">Browser storage is unavailable. Progress will not survive a reload.</p>' : ''}
        </section>`;
    app.querySelectorAll('[data-exam]').forEach(b => b.addEventListener('click', () => selectExam(b.dataset.exam)));
    scrollTop();
}

// Restore only the chosen exam; use its own storage key to avoid mixing progress.
function selectExam(id) {
    clearInterval(timer);
    exam = catalog.find(e => e.id === id);
    if (!exam) {
        return catalogHome();
    }
    KEY = storageKey(id);
    reviewFilter = 'all';
    state = restore();
    if (state && !state.finished && state.mode === 'exam' && Date.now() >= state.deadline) {
        finish('timeout');
    } else {
        home();
    }
}

// -----------------------------------------------------------------------------
// 09. Data validation and initialization
// -----------------------------------------------------------------------------
// Check the expected JSON structure before rendering any questions.
function validateExam(e, code) {
    return e
        && typeof e.id === 'string'
        && e.id.startsWith(code + '-')
        && e.minutes === 90
        && Array.isArray(e.questions)
        && e.questions.length === 60
        && e.questions.every((q, i) =>
            q.id === i + 1
            && typeof q.question === 'string'
            && typeof q.explanation === 'string'
            && typeof q.objective === 'string'
            && ['text', 'single', 'multiple'].includes(q.type)
            && Array.isArray(q.correct)
            && q.correct.length > 0
            && Array.isArray(q.options)
            && (q.type === 'text'
                ? q.options.length === 0
                : q.options.length === 5
                    && q.correct.every(a => q.options.some(o => o.id === a)))
        );
}

// Fetch both question banks relative to this page, validate them, then show the catalog.
async function init() {
    try {
        const codes = ['101-500', '102-500'];
        const groups = await Promise.all(codes.map(async (code) => {
            const res = await fetch(`./data/${code}.json?v=2`, { cache: 'no-cache' });
            if (!res.ok) {
                throw Error(`${code}: HTTP ${res.status}`);
            }
            const data = await res.json();
            if (!Array.isArray(data.exams) || data.exams.length !== 5 || !data.exams.every(e => validateExam(e, code))) {
                throw Error(`Invalid exam data: ${code}`);
            }
            return data.exams;
        }));
        catalog = groups.flat();
        if (new Set(catalog.map(e => e.id)).size !== 10) {
            throw Error('Duplicate exam IDs');
        }
        catalogHome();
    } catch (e) {
        app.innerHTML = `
            <section class="panel stack">
                <h1>Exams could not load</h1>
                <p>${esc(e.message)}</p>
                <p>Open the GitHub Pages site or run a local HTTP server in the EXAM_SIMULATOR directory. Make sure both JSON files and the updated script have been uploaded.</p>
                <button id="retry">Try again</button>
            </section>`;
        bind('retry', init);
    }
}
// The deferred script runs after the document is parsed.
init();
