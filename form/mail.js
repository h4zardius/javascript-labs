// Читаем данные, переданные через хранилище текущей вкладки.
function readProfile() {
  try {
    return JSON.parse(sessionStorage.getItem("registration"));
  } catch {
    return null;
  }
}

const profile = readProfile();
if (profile && profile.name && profile.email) {
  document.getElementById("name").textContent = profile.name;
  document.getElementById("address").textContent = profile.email;
  document.getElementById("empty").hidden = true;
  document.getElementById("profile").hidden = false;

  const subject = "Подтверждение регистрации";
  const body = "Здравствуйте, " + profile.name + "!\r\n\r\n" +
    "Ваша регистрационная форма успешно заполнена.\r\nАдрес регистрации: " + profile.email;
  const address = encodeURIComponent(profile.email).replace("%40", "@");
  document.getElementById("mail").href =
    "mailto:" + address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}
