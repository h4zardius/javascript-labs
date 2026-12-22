const form = document.getElementById("form");
const username = document.getElementById("username");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmation = document.getElementById("confirm");
const fields = [username, email, password, confirmation];

// Возле каждого требования показываем отдельный результат проверки.
function checkPassword(value) {
  const rules = {
    length: Array.from(value).length >= 8,
    digit: /[0-9]/.test(value),
    lower: /\p{Ll}/u.test(value),
    upper: /\p{Lu}/u.test(value)
  };
  for (const [id, passed] of Object.entries(rules)) {
    const item = document.getElementById(id);
    item.className = passed ? "valid" : "invalid";
  }
  return Object.values(rules).every(Boolean);
}

function validate(field) {
  let error = "";
  if (field === username && !username.value.trim()) {
    error = "Введите имя пользователя.";
  }
  if (field === email) {
    if (!email.value) error = "Введите адрес почты.";
    else if (!email.validity.valid || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
      error = "Проверьте адрес, например name@example.com.";
    }
  }
  if (field === password && !checkPassword(password.value)) {
    error = password.value ? "Выполните все условия пароля." : "Введите пароль.";
  }
  if (field === confirmation) {
    if (!confirmation.value) error = "Повторите пароль.";
    else if (confirmation.value !== password.value) error = "Пароли не совпадают.";
  }

  field.setAttribute("aria-invalid", Boolean(error));
  field.parentElement.className = error ? "control invalid" : "control valid";
  document.getElementById(field.id + "-error").textContent = error;
  return error === "";
}

for (const field of fields) {
  field.addEventListener("input", () => {
    validate(field);
    if (field === password && confirmation.value) validate(confirmation);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const invalid = fields.filter(field => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }

  // На следующую страницу нужны только имя и адрес. Пароль остаётся в форме.
  const profile = { name: username.value.trim(), email: email.value.trim() };
  try {
    sessionStorage.setItem("registration", JSON.stringify(profile));
    location.href = "result.html";
  } catch {
    document.getElementById("storage-error").textContent =
      "Браузер запретил хранение данных вкладки. Разрешите его и повторите попытку.";
  }
});
