// Simple, safe calculator with keyboard support and live preview

const displayEl = document.getElementById('display');
const previewEl = document.getElementById('preview');
const keys = document.querySelectorAll('.keys button');

let expr = ''; // expression shown (with ×, ÷, − symbols for UI)

// helper: convert UI symbols to JS operators
function toJS(s) {
    return s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
}

// validate allowed characters before eval (digits, operators, parentheses, dot, spaces)
function isSafe(jsExpr) {
    return /^[0-9+\-*/().\s]+$/.test(jsExpr);
}

// evaluate expression safely
function safeEval(s) {
    try {
        const js = toJS(s);
        if (!isSafe(js)) return null;
        // prevent extremely long or malicious input
        if (js.length > 200) return null;
        // eslint-disable-next-line no-new-func
        const result = Function(`"use strict"; return (${js})`)();
        if (result === Infinity || result === -Infinity || Number.isNaN(result)) return null;
        // round long decimals
        return (Math.round((result + Number.EPSILON) * 1e10) / 1e10).toString();
    } catch (e) {
        return null;
    }
}

function updateDisplay() {
    displayEl.value = expr || '0';
    const res = safeEval(expr);
    previewEl.textContent = res !== null ? `= ${res}` : '=';
}

// insert value at end
function insert(val) {
    expr += val;
    updateDisplay();
}

function clearAll() {
    expr = '';
    updateDisplay();
}

function backspace() {
    expr = expr.slice(0, -1);
    updateDisplay();
}

function equals() {
    const res = safeEval(expr);
    if (res !== null) {
        expr = res;
        updateDisplay();
    } else {
        // show error briefly
        previewEl.textContent = '= Error';
        setTimeout(updateDisplay, 800);
    }
}

// button clicks
keys.forEach(btn => {
    btn.addEventListener('click', () => {
        const val = btn.dataset.value;
        const action = btn.dataset.action;
        if (action === 'clear') clearAll();
        else if (action === 'back') backspace();
        else if (action === 'equals') equals();
        else if (val) insert(val);
    });
});

// keyboard support
window.addEventListener('keydown', (e) => {
    // allow digits, operators, parentheses, dot, backspace, Enter
    const key = e.key;

    if ((/^[0-9]$/).test(key)) { insert(key); e.preventDefault(); return; }
    if (key === '.') { insert('.'); e.preventDefault(); return; }
    if (key === '+' || key === '-') { insert(key); e.preventDefault(); return; }
    if (key === '*' || key === '/') { // map * / to × ÷ for UI
        insert(key === '*' ? '×' : '÷'); e.preventDefault(); return;
    }
    if (key === '(' || key === ')') { insert(key); e.preventDefault(); return; }
    if (key === 'Enter' || key === '=') { equals(); e.preventDefault(); return; }
    if (key === 'Backspace') { backspace(); e.preventDefault(); return; }
    if (key.toLowerCase() === 'c') { clearAll(); e.preventDefault(); return; }
});

// allow clicking the display to copy current value
displayEl.addEventListener('click', () => {
    navigator.clipboard?.writeText(displayEl.value).then(() => {
        previewEl.textContent = '= Copied';
        setTimeout(updateDisplay, 700);
    }).catch(() => {/* ignore */ });
});

// init
updateDisplay();
