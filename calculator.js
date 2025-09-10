// Calculator State
let calculatorState = {
    currentInput: '',
    equation: '',
    result: '0',
    memory: 0,
    shiftActive: false,
    alphaActive: false,
    angleMode: 'DEG',
    lastResult: 0
};

// DOM Elements
const equationDisplay = document.getElementById('equation');
const resultDisplay = document.getElementById('result');
const shiftIndicator = document.getElementById('shift-indicator');
const alphaIndicator = document.getElementById('alpha-indicator');
const calculator = document.getElementById('calculator');

// Utility Functions
function resetModes() {
    calculatorState.shiftActive = false;
    calculatorState.alphaActive = false;
    updateIndicators();
}

function updateIndicators() {
    shiftIndicator.style.display = calculatorState.shiftActive ? 'block' : 'none';
    alphaIndicator.style.display = calculatorState.alphaActive ? 'block' : 'none';
    
    if (calculatorState.shiftActive) {
        calculator.classList.add('shift-active');
    } else {
        calculator.classList.remove('shift-active');
    }
    
    if (calculatorState.alphaActive) {
        calculator.classList.add('alpha-active');
    } else {
        calculator.classList.remove('alpha-active');
    }
}

function updateDisplay() {
    equationDisplay.textContent = calculatorState.equation || '';
    resultDisplay.textContent = calculatorState.result;
}

function isLastCharOperator(equation) {
    const lastChar = equation.slice(-1);
    return ['+', '-', '×', '÷'].includes(lastChar);
}

function handleFactorial(expression) {
    return expression.replace(/(\d+)!/g, (match, num) => {
        const n = parseInt(num);
        if (n < 0) return 'NaN';
        if (n === 0 || n === 1) return '1';
        let fact = 1;
        for (let i = 2; i <= n; i++) {
            fact *= i;
        }
        return fact.toString();
    });
}

function formatResult(num) {
    if (isNaN(num) || !isFinite(num)) {
        return 'Error';
    }
    
    if (Math.abs(num) >= 1e10 || (Math.abs(num) < 1e-6 && num !== 0)) {
        return num.toExponential(8);
    } else {
        return parseFloat(num.toPrecision(12)).toString();
    }
}

function calculate() {
    if (calculatorState.equation === '') return;
    
    try {
        let expression = calculatorState.equation
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/π/g, Math.PI.toString())
            .replace(/sin\(/g, 'Math.sin(')
            .replace(/cos\(/g, 'Math.cos(')
            .replace(/tan\(/g, 'Math.tan(')
            .replace(/asin\(/g, 'Math.asin(')
            .replace(/acos\(/g, 'Math.acos(')
            .replace(/atan\(/g, 'Math.atan(')
            .replace(/log\(/g, 'Math.log10(')
            .replace(/ln\(/g, 'Math.log(')
            .replace(/e\^\(/g, 'Math.exp(')
            .replace(/10\^\(/g, 'Math.pow(10,')
            .replace(/√\(/g, 'Math.sqrt(')
            .replace(/\^2/g, '**2')
            .replace(/\^/g, '**')
            .replace(/!/g, '');
        
        expression = handleFactorial(expression);
        
        const result = eval(expression);
        const formattedResult = formatResult(result);
        
        calculatorState.result = formattedResult;
        calculatorState.lastResult = result;
        calculatorState.currentInput = '';
        
        updateDisplay();
        
    } catch (error) {
        calculatorState.result = 'Error';
        updateDisplay();
    }
    
    resetModes();
}

function addButtonPressEffect(button) {
    button.classList.add('button-pressed');
    setTimeout(() => {
        button.classList.remove('button-pressed');
    }, 200);
}

// Main Function Handler
function handleFunction(func, buttonElement) {
    if (buttonElement) {
        addButtonPressEffect(buttonElement);
    }
    
    switch(func) {
        case 'shift':
            calculatorState.shiftActive = !calculatorState.shiftActive;
            calculatorState.alphaActive = false;
            updateIndicators();
            break;
            
        case 'alpha':
            calculatorState.alphaActive = !calculatorState.alphaActive;
            calculatorState.shiftActive = false;
            updateIndicators();
            break;
            
        case 'ac':
            calculatorState.currentInput = '';
            calculatorState.equation = '';
            calculatorState.result = '0';
            calculatorState.shiftActive = false;
            calculatorState.alphaActive = false;
            updateDisplay();
            updateIndicators();
            break;
            
        case 'del':
            if (calculatorState.currentInput.length > 0) {
                calculatorState.currentInput = calculatorState.currentInput.slice(0, -1);
                calculatorState.equation = calculatorState.equation.slice(0, -1);
                if (calculatorState.currentInput === '') {
                    calculatorState.result = '0';
                }
            }
            updateDisplay();
            break;
            
        case 'equals':
            calculate();
            break;
            
        case '0': case '1': case '2': case '3': case '4':
        case '5': case '6': case '7': case '8': case '9':
            if (calculatorState.result !== '0' && calculatorState.equation === '') {
                // Start fresh after calculation
                calculatorState.currentInput = func;
                calculatorState.equation = func;
                calculatorState.result = func;
            } else {
                calculatorState.currentInput += func;
                calculatorState.equation += func;
                calculatorState.result = calculatorState.currentInput || '0';
            }
            resetModes();
            updateDisplay();
            break;
            
        case 'decimal':
            if (!calculatorState.currentInput.includes('.')) {
                const decimal = calculatorState.currentInput === '' ? '0.' : '.';
                calculatorState.currentInput += decimal;
                calculatorState.equation += decimal;
                calculatorState.result = calculatorState.currentInput;
            }
            resetModes();
            updateDisplay();
            break;
            
        case 'add': case 'subtract': case 'multiply': case 'divide':
            if (calculatorState.currentInput !== '' || calculatorState.equation !== '') {
                const operators = {
                    'add': '+',
                    'subtract': '-', 
                    'multiply': '×',
                    'divide': '÷'
                };
                
                if (isLastCharOperator(calculatorState.equation)) {
                    calculatorState.equation = calculatorState.equation.slice(0, -1);
                }
                
                calculatorState.equation += operators[func];
                calculatorState.currentInput = '';
            }
            resetModes();
            updateDisplay();
            break;
            
        case 'leftparen': case 'rightparen':
            const paren = func === 'leftparen' ? '(' : ')';
            calculatorState.equation += paren;
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'sin': case 'cos': case 'tan':
            const functions = {
                'sin': calculatorState.shiftActive ? 'asin(' : 'sin(',
                'cos': calculatorState.shiftActive ? 'acos(' : 'cos(',
                'tan': calculatorState.shiftActive ? 'atan(' : 'tan('
            };
            
            calculatorState.equation += functions[func];
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'log': case 'ln':
            if (calculatorState.shiftActive) {
                calculatorState.equation += func === 'log' ? '10^(' : 'e^(';
            } else {
                calculatorState.equation += func + '(';
            }
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'square':
            if (calculatorState.shiftActive) {
                calculatorState.equation += '√(';
            } else {
                calculatorState.equation += '^2';
            }
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'power':
            calculatorState.equation += '^';
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'factorial':
            calculatorState.equation += '!';
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'exp':
            calculatorState.equation += 'π';
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'ans':
            calculatorState.equation += calculatorState.lastResult.toString();
            calculatorState.currentInput = '';
            resetModes();
            updateDisplay();
            break;
            
        case 'm+':
            if (calculatorState.shiftActive) {
                calculatorState.memory -= parseFloat(calculatorState.result) || 0;
            } else {
                calculatorState.memory += parseFloat(calculatorState.result) || 0;
            }
            resetModes();
            break;
            
        default:
            // Handle other functions here
            resetModes();
            break;
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Button click handlers
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const func = this.getAttribute('data-func');
            handleFunction(func, this);
        });
    });

    // Keyboard event handlers
    document.addEventListener('keydown', function(e) {
        const key = e.key;
        e.preventDefault();
        
        let func = null;
        let buttonElement = null;
        
        if (key >= '0' && key <= '9') {
            func = key;
            buttonElement = document.querySelector(`[data-func="${key}"]`);
        } else if (key === '.') {
            func = 'decimal';
            buttonElement = document.querySelector('[data-func="decimal"]');
        } else if (key === '+') {
            func = 'add';
            buttonElement = document.querySelector('[data-func="add"]');
        } else if (key === '-') {
            func = 'subtract';
            buttonElement = document.querySelector('[data-func="subtract"]');
        } else if (key === '*') {
            func = 'multiply';
            buttonElement = document.querySelector('[data-func="multiply"]');
        } else if (key === '/') {
            func = 'divide';
            buttonElement = document.querySelector('[data-func="divide"]');
        } else if (key === 'Enter' || key === '=') {
            func = 'equals';
            buttonElement = document.querySelector('[data-func="equals"]');
        } else if (key === 'Escape') {
            func = 'ac';
            buttonElement = document.querySelector('[data-func="ac"]');
        } else if (key === 'Backspace') {
            func = 'del';
            buttonElement = document.querySelector('[data-func="del"]');
        } else if (key === '(') {
            func = 'leftparen';
            buttonElement = document.querySelector('[data-func="leftparen"]');
        } else if (key === ')') {
            func = 'rightparen';
            buttonElement = document.querySelector('[data-func="rightparen"]');
        }
        
        if (func) {
            handleFunction(func, buttonElement);
        }
    });

    // Initialize display
    updateDisplay();
    updateIndicators();
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { handleFunction, calculatorState };
}