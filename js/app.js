/**
 * Amine Calc — Main Application Controller
 * Handles UI, Events, and binds Engines
 */

document.addEventListener('DOMContentLoaded', () => {
    const calc = new CalculatorEngine();
    const conv = new UnitConverter();

    // DOM Elements
    const displayResult = document.getElementById('result-display');
    const displayExpr = document.getElementById('expression-display');
    const historyList = document.getElementById('history-list');
    const historyEmpty = document.getElementById('history-empty');
    const historyPanel = document.getElementById('history-panel');
    const modeTabs = document.querySelectorAll('.mode-tab');
    
    // Keypads
    const standardKeypad = document.getElementById('standard-keypad');
    const scientificKeypad = document.getElementById('scientific-keypad');
    const programmerKeypad = document.getElementById('programmer-keypad');
    const converterSection = document.getElementById('converter-section');
    const programmerDisplay = document.getElementById('programmer-display');

    // Theme & Utility
    const themeToggle = document.getElementById('theme-toggle');
    const historyToggle = document.getElementById('history-toggle');
    const clearHistoryBtn = document.getElementById('clear-history');
    const footerYear = document.getElementById('footer-year');
    
    // Current State
    let currentMode = 'standard';
    let history = JSON.parse(localStorage.getItem('amineCalcHistory') || '[]');

    // Initialize
    if (footerYear) footerYear.textContent = new Date().getFullYear();
    renderHistory();
    updateDisplay();

    // --- Core UI Functions ---

    function updateDisplay() {
        displayResult.textContent = calc.currentValue;
        displayExpr.textContent = calc.expression;
        
        // Handle font size for long numbers
        if (calc.currentValue.length > 10) {
            displayResult.style.fontSize = '1.8rem';
        } else if (calc.currentValue.length > 7) {
            displayResult.style.fontSize = '2.2rem';
        } else {
            displayResult.style.fontSize = '2.8rem';
        }

        // Programmer updates
        if (currentMode === 'programmer') {
            const bases = calc.getBases();
            document.getElementById('hex-value').textContent = bases.hex;
            document.getElementById('dec-value').textContent = bases.dec;
            document.getElementById('oct-value').textContent = bases.oct;
            document.getElementById('bin-value').textContent = bases.bin;
        }
    }

    function handleInput(action, value) {
        let result;
        
        switch (action) {
            case 'number':
                calc.appendNumber(value);
                break;
            case 'decimal':
                calc.appendDecimal();
                break;
            case 'operator':
                calc.setOperator(value);
                break;
            case 'equals':
                result = calc.calculate();
                if (result) addToHistory(result);
                break;
            case 'clear':
                calc.clear();
                break;
            case 'ce':
                calc.ce();
                break;
            case 'backspace':
                calc.backspace();
                break;
            case 'negate':
                calc.negate();
                break;
            case 'sci-func':
                result = calc.sciFunc(value);
                if (result) addToHistory(result);
                break;
            case 'constant':
                calc.setConstant(value);
                break;
            case 'toggle-angle':
                const mode = calc.toggleAngleMode();
                document.getElementById('key-angle').textContent = mode;
                document.getElementById('angle-indicator').textContent = mode;
                document.getElementById('angle-indicator').style.display = 'block';
                break;
            case 'memory':
                handleMemory(value);
                break;
        }
        
        updateDisplay();
        provideHapticFeedback();
    }

    function handleMemory(op) {
        const val = parseFloat(calc.currentValue);
        const memIndicator = document.getElementById('memory-indicator');
        
        switch (op) {
            case 'mc': calc.memory = 0; break;
            case 'mr': calc.currentValue = calc.memory.toString(); calc.isNewInput = true; break;
            case 'm+': calc.memory += val; break;
            case 'm-': calc.memory -= val; break;
            case 'ms': calc.memory = val; break;
        }
        
        memIndicator.style.display = calc.memory !== 0 ? 'block' : 'none';
    }

    // --- Event Listeners ---

    // Keypad Clicks
    document.querySelectorAll('.key').forEach(key => {
        key.addEventListener('click', (e) => {
            const action = key.dataset.action;
            const value = key.dataset.value;
            
            // Visual feedback
            createRipple(e, key);
            
            if (action) {
                handleInput(action, value);
            }
        });
    });

    // Mode Switching
    modeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const mode = tab.dataset.mode;
            switchMode(mode);
        });
    });

    function switchMode(mode) {
        currentMode = mode;
        
        // Update tabs
        modeTabs.forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
        
        // Hide all
        [standardKeypad, scientificKeypad, programmerKeypad, converterSection, programmerDisplay].forEach(el => {
            if (el) el.style.display = 'none';
        });

        // Show specific
        if (mode === 'standard') standardKeypad.style.display = 'block';
        if (mode === 'scientific') scientificKeypad.style.display = 'block';
        if (mode === 'programmer') {
            programmerKeypad.style.display = 'block';
            programmerDisplay.style.display = 'block';
        }
        if (mode === 'converter') {
            converterSection.style.display = 'block';
            initConverter();
        }

        provideHapticFeedback();
    }

    // history
    function addToHistory(item) {
        history.unshift(item);
        if (history.length > 50) history.pop();
        localStorage.setItem('amineCalcHistory', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        if (!historyList) return;
        
        if (history.length === 0) {
            historyEmpty.style.display = 'flex';
            historyList.querySelectorAll('.history-item').forEach(el => el.remove());
            return;
        }

        historyEmpty.style.display = 'none';
        // Clear existing items but keep empty state hidden
        historyList.querySelectorAll('.history-item').forEach(el => el.remove());

        history.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">${item.result}</div>
            `;
            div.addEventListener('click', () => {
                calc.currentValue = item.result;
                calc.expression = item.expression;
                calc.isNewInput = true;
                updateDisplay();
            });
            historyList.appendChild(div);
        });
    }

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        const doc = document.documentElement;
        const currentTheme = doc.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        doc.setAttribute('data-theme', newTheme);
        localStorage.setItem('amineCalcTheme', newTheme);
    });

    // History Toggle
    historyToggle.addEventListener('click', () => {
        historyPanel.classList.toggle('open');
    });

    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        localStorage.removeItem('amineCalcHistory');
        renderHistory();
    });

    // Keyboard Support
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        
        if (/[0-9]/.test(key)) handleInput('number', key);
        if (key === '.') handleInput('decimal');
        if (['+', '-', '*', '/'].includes(key)) handleInput('operator', key);
        if (key === 'Enter' || key === '=') { e.preventDefault(); handleInput('equals'); }
        if (key === 'Backspace') handleInput('backspace');
        if (key === 'Escape') handleInput('clear');
        if (key === '%') handleInput('sci-func', 'percent');
    });

    // --- Converter UI Logic ---
    function initConverter() {
        const catTabs = document.querySelectorAll('.conv-tab');
        const selectFrom = document.getElementById('converter-from');
        const selectTo = document.getElementById('converter-to');
        const inputFrom = document.getElementById('converter-from-value');
        const inputTo = document.getElementById('converter-to-value');
        const formulaText = document.getElementById('converter-formula');
        const swapBtn = document.getElementById('converter-swap');

        function updateUnits() {
            const units = conv.getUnits();
            selectFrom.innerHTML = '';
            selectTo.innerHTML = '';
            
            Object.entries(units).forEach(([code, data]) => {
                const opt1 = new Option(data.name, code);
                const opt2 = new Option(data.name, code);
                selectFrom.add(opt1);
                selectTo.add(opt2);
            });
            
            if (selectTo.options.length > 1) selectTo.selectedIndex = 1;
            doConvert();
        }

        function doConvert() {
            const val = inputFrom.value;
            if (val === '') {
                inputTo.value = '';
                formulaText.textContent = '';
                return;
            }
            
            const result = conv.convert(val, selectFrom.value, selectTo.value);
            inputTo.value = parseFloat(result.toFixed(6));
            formulaText.textContent = conv.getFormula(val, selectFrom.value, selectTo.value);
        }

        catTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                catTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                conv.setCategory(tab.dataset.category);
                updateUnits();
            });
        });

        [selectFrom, selectTo, inputFrom].forEach(el => {
            el.addEventListener('input', doConvert);
        });

        swapBtn.addEventListener('click', () => {
            const temp = selectFrom.value;
            selectFrom.value = selectTo.value;
            selectTo.value = temp;
            doConvert();
        });

        updateUnits();
    }

    // Helpers
    function createRipple(e, el) {
        const ripple = document.createElement('span');
        ripple.className = 'key-ripple';
        el.appendChild(ripple);

        const rect = el.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;

        ripple.addEventListener('animationend', () => ripple.remove());
    }

    function provideHapticFeedback() {
        if (window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(10);
        }
    }

    // Keyboard hint close
    const hintClose = document.getElementById('hint-close');
    if (hintClose) {
        hintClose.addEventListener('click', () => {
            document.getElementById('keyboard-hint').classList.add('hidden');
        });
    }

    // Theme initialization from localStorage
    const savedTheme = localStorage.getItem('amineCalcTheme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
});
