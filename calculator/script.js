const result = document.querySelector("#result");
const expression = document.querySelector("#expression");
const keys = document.querySelector(".keys");
const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// Строка сохраняет десятичную точку и нули, пока вводится число.
let entry = "0";
let first = null;
let operation = "";
// Режим отличает ввод цифр от ожидания второго числа и готового результата.
let mode = "result";
let repeat = null;

function clearAll() {
  entry = "0";
  first = null;
  operation = "";
  mode = "result";
  repeat = null;
  expression.textContent = "";
}

function render() {
  result.textContent = entry;
  result.className = "result";
  if (entry.length > 13) result.className = "long";
  else if (entry.length > 8) result.className = "medium";
  for (const button of keys.querySelectorAll(".primary")) {
    button.classList.toggle("selected", button.dataset.key === operation);
  }
}

function format(value) {
  if (!Number.isFinite(value)) throw new Error("Слишком большое число");
  // Убираем погрешность вроде 0.30000000000000004.
  return String(Number(value.toPrecision(15)));
}

function enterDigits(key) {
  if (mode !== "input") {
    entry = "0";
    mode = "input";
    if (!operation) expression.textContent = "";
  }
  repeat = null;
  if (key === ".") {
    if (!entry.includes(".")) entry += ".";
    return;
  }
  const next = (entry + key).replace(/^(-?)0+(?=\d)/, "$1");
  if (next.replace(/\D/g, "").length <= 15) entry = next;
}

function calculate(a, sign, b) {
  switch (sign) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/":
      if (b === 0) throw new Error("Деление на ноль");
      return a / b;
  }
}

function selectOperation(sign) {
  // При вводе 10 + 5 + сначала получаем 15 и запоминаем следующий плюс.
  if (operation && mode !== "waiting") {
    entry = format(calculate(first, operation, Number(entry)));
  }
  first = Number(entry);
  operation = sign;
  expression.textContent = entry + " " + symbols[sign];
  mode = "waiting";
  repeat = null;
}

function equals() {
  if (operation) {
    if (mode === "waiting") return;
    repeat = { sign: operation, second: Number(entry) };
  }
  if (!repeat) return;

  // Повторное нажатие "=" ещё раз применяет последнюю операцию.
  const a = first ?? Number(entry);
  const { sign, second } = repeat;
  expression.textContent = a + " " + symbols[sign] + " " + second + " =";
  entry = format(calculate(a, sign, second));
  first = null;
  operation = "";
  mode = "result";
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) throw new Error("Нужно целое число от 0 до 170");
  if (n > 170) throw new Error("Факториал слишком велик");
  let value = 1;
  for (let i = 2; i <= n; i++) value *= i;
  return value;
}

function unary(key) {
  if (mode === "waiting") {
    if (key !== "sign") return;
    entry = "0";
  }
  repeat = null;
  if (!operation) expression.textContent = "";
  const n = Number(entry);
  switch (key) {
    case "sign":
      entry = entry.startsWith("-") ? entry.slice(1) : "-" + entry;
      if (n === 0) mode = "input";
      return;
    case "sqrt":
      if (n < 0) throw new Error("Корень из отрицательного числа");
      entry = format(Math.sqrt(n));
      break;
    case "square":
      entry = format(n * n);
      break;
    case "factorial":
      entry = format(factorial(n));
      break;
    case "%":
      // Для 200 + 10% берём 10% от 200, отдельно 10% равно 0.1.
      const base = operation === "+" || operation === "-" ? first : 1;
      entry = format(base * (n / 100));
      break;
  }
  mode = "result";
}

function press(key) {
  try {
    if (key === "C") clearAll();
    else if (/^(\d|000|\.)$/.test(key)) enterDigits(key);
    else if (key === "Backspace") {
      if (mode !== "input") return;
      entry = entry.slice(0, -1);
      if (!entry || entry === "-") entry = "0";
    } else if (Object.hasOwn(symbols, key)) selectOperation(key);
    else if (key === "=") equals();
    else unary(key);
  } catch (error) {
    clearAll();
    expression.textContent = error.message;
  }
  render();
}

keys.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) press(button.dataset.key);
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key === "Enter" && event.target.matches("button:focus-visible")) return;
  const shortcuts = { Enter: "=", Escape: "C", ",": ".", "!": "factorial" };
  const key = shortcuts[event.key] ?? event.key;
  if (/^[0-9.+*/%=-]$/.test(key) || ["Backspace", "C", "factorial"].includes(key)) {
    event.preventDefault();
    press(key);
  }
});

function colorButton(id, element, className) {
  const button = document.getElementById(id);
  button.addEventListener("click", () => {
    const active = element.classList.toggle(className);
    button.setAttribute("aria-pressed", active);
  });
}

colorButton("background", document.body, "dark");
colorButton("display", document.querySelector(".screen"), "blue");
