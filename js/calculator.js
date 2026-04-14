/**
 * CalcPro — Core Calculator Engine
 * Handles Standard, Scientific, and Programmer math logic
 */

class CalculatorEngine {
    constructor() {
        this.clear();
        this.memory = 0;
        this.angleMode = 'DEG'; // 'DEG' or 'RAD'
    }

    clear() {
        this.currentValue = '0';
        this.expression = '';
        this.operator = null;
        this.previousValue = null;
        this.isNewInput = true;
        this.isError = false;
    }

    ce() {
        this.currentValue = '0';
        this.isNewInput = true;
    }

    backspace() {
        if (this.isError || this.isNewInput) return;
        
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
            this.isNewInput = true;
        }
    }

    appendNumber(number) {
        if (this.isError) this.clear();
        
        if (this.isNewInput) {
            this.currentValue = number.toString();
            this.isNewInput = false;
        } else {
            if (this.currentValue === '0' && number !== '.') {
                this.currentValue = number.toString();
            } else {
                this.currentValue += number.toString();
            }
        }
    }

    appendDecimal() {
        if (this.isNewInput) {
            this.currentValue = '0.';
            this.isNewInput = false;
            return;
        }
        if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
    }

    negate() {
        if (this.currentValue === '0') return;
        if (this.currentValue.startsWith('-')) {
            this.currentValue = this.currentValue.slice(1);
        } else {
            this.currentValue = '-' + this.currentValue;
        }
    }

    setOperator(op) {
        const val = parseFloat(this.currentValue);
        
        if (this.operator && !this.isNewInput) {
            this.calculate();
        }
        
        this.previousValue = parseFloat(this.currentValue);
        this.operator = op;
        this.expression = `${this.formatDisplayValue(this.previousValue)} ${this.getOperatorSymbol(op)}`;
        this.isNewInput = true;
    }

    calculate() {
        if (this.operator === null || this.isNewInput) return;
        
        const prev = this.previousValue;
        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operator) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '*': result = prev * current; break;
            case '/': 
                if (current === 0) {
                    this.isError = true;
                    this.currentValue = "Can't divide by zero";
                    return;
                }
                result = prev / current; 
                break;
            default: return;
        }

        const historyItem = {
            expression: `${this.formatDisplayValue(prev)} ${this.getOperatorSymbol(this.operator)} ${this.formatDisplayValue(current)} =`,
            result: this.formatResult(result)
        };

        this.currentValue = result.toString();
        this.expression = '';
        this.operator = null;
        this.previousValue = null;
        this.isNewInput = true;

        return historyItem;
    }

    formatResult(num) {
        if (isNaN(num)) return "Error";
        if (!isFinite(num)) return "Infinity";
        
        // Handle floating point precision issues
        const result = parseFloat(num.toPrecision(12));
        return result.toString();
    }

    formatDisplayValue(num) {
        if (typeof num === 'string') return num;
        return num.toString();
    }

    getOperatorSymbol(op) {
        switch (op) {
            case '/': return '÷';
            case '*': return '×';
            case '-': return '−';
            case '+': return '+';
            default: return op;
        }
    }

    // --- Scientific Functions ---

    sciFunc(func) {
        const current = parseFloat(this.currentValue);
        let result;
        let exprPrefix = '';

        switch (func) {
            case 'sin':
                result = this.angleMode === 'DEG' ? Math.sin(current * Math.PI / 180) : Math.sin(current);
                exprPrefix = `sin(${current})`;
                break;
            case 'cos':
                result = this.angleMode === 'DEG' ? Math.cos(current * Math.PI / 180) : Math.cos(current);
                exprPrefix = `cos(${current})`;
                break;
            case 'tan':
                result = this.angleMode === 'DEG' ? Math.tan(current * Math.PI / 180) : Math.tan(current);
                exprPrefix = `tan(${current})`;
                break;
            case 'ln':
                if (current <= 0) { this.isError = true; this.currentValue = 'Invalid Input'; return; }
                result = Math.log(current);
                exprPrefix = `ln(${current})`;
                break;
            case 'log':
                if (current <= 0) { this.isError = true; this.currentValue = 'Invalid Input'; return; }
                result = Math.log10(current);
                exprPrefix = `log(${current})`;
                break;
            case 'sqrt':
                if (current < 0) { this.isError = true; this.currentValue = 'Invalid Input'; return; }
                result = Math.sqrt(current);
                exprPrefix = `√(${current})`;
                break;
            case 'square':
                result = Math.pow(current, 2);
                exprPrefix = `sqr(${current})`;
                break;
            case 'reciprocal':
                if (current === 0) { this.isError = true; this.currentValue = 'Cannot divide by zero'; return; }
                result = 1 / current;
                exprPrefix = `1/(${current})`;
                break;
            case 'factorial':
                if (current < 0 || !Number.isInteger(current)) { this.isError = true; this.currentValue = 'Invalid Input'; return; }
                result = this.factorial(current);
                exprPrefix = `${current}!`;
                break;
            case 'abs':
                result = Math.abs(current);
                exprPrefix = `abs(${current})`;
                break;
            case 'floor':
                result = Math.floor(current);
                exprPrefix = `floor(${current})`;
                break;
            case 'ceil':
                result = Math.ceil(current);
                exprPrefix = `ceil(${current})`;
                break;
            case '10x':
                result = Math.pow(10, current);
                exprPrefix = `10^(${current})`;
                break;
            case 'mod':
                this.setOperator('%'); // Reuse operator logic for simplicity
                return;
            case 'percent':
                result = current / 100;
                this.currentValue = result.toString();
                this.isNewInput = true;
                return;
            default: return;
        }

        const historyItem = {
            expression: `${exprPrefix} =`,
            result: this.formatResult(result)
        };

        this.currentValue = result.toString();
        this.isNewInput = true;
        return historyItem;
    }

    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let res = 1;
        for (let i = 2; i <= n; i++) res *= i;
        return res;
    }

    setConstant(constName) {
        if (constName === 'pi') this.currentValue = Math.PI.toString();
        if (constName === 'e') this.currentValue = Math.E.toString();
        this.isNewInput = false;
    }

    toggleAngleMode() {
        this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
        return this.angleMode;
    }

    // --- Programmer Mode ---
    getBases() {
        const val = parseInt(this.currentValue);
        if (isNaN(val)) return { hex: '0', dec: '0', oct: '0', bin: '0' };
        
        return {
            hex: val.toString(16).toUpperCase(),
            dec: val.toString(10),
            oct: val.toString(8),
            bin: val.toString(2)
        };
    }
}
