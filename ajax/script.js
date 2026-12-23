const cityId = 15; // Брюссель
const url = "https://raw.githubusercontent.com/RFUNN/JSON_Data/main/climate.json";
const months = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн",
                "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
const statusLine = document.getElementById("status");
document.getElementById("source").href = url;
let chart;

async function loadData() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const cities = await response.json();
    const city = cities.find(item => item.id === cityId);
    if (city?.monthlyAvg?.length !== 12 || !city.monthlyAvg.every(month =>
      Number.isFinite(month.high) && Number.isFinite(month.low))) {
      throw new Error("Неполные данные о температуре");
    }
    showClimate(city.monthlyAvg);
    statusLine.textContent = "";
  } catch {
    statusLine.textContent = "Показана локальная копия данных.";
  } finally {
    clearTimeout(timer);
  }
}

function drawChart(datasets) {
  if (chart) chart.destroy();
  chart = new Chart(document.getElementById("chart"), {
    type: "line",
    data: { labels: months, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "bottom",
          labels: { usePointStyle: true, boxHeight: 6, padding: 18, color: "#333" }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Температура, °C" },
          grid: { color: "#dedede" }
        },
        x: { grid: { color: "#eeeeee" } }
      }
    }
  });
}

function showClimate(records) {
  const body = document.getElementById("values");
  body.replaceChildren();
  records.forEach((month, i) => {
    const row = body.insertRow();
    row.insertCell().textContent = months[i];
    row.insertCell().textContent = month.high;
    row.insertCell().textContent = month.low;
    row.insertCell().textContent = month.high - month.low;
  });

  drawChart([
    {
      label: "Средний максимум",
      data: records.map(item => item.high),
      borderColor: "#c33e30",
      backgroundColor: "#c33e30",
      borderWidth: 2,
      tension: 0.25
    },
    {
      label: "Средний минимум",
      data: records.map(item => item.low),
      borderColor: "#2462a3",
      backgroundColor: "#2462a3",
      borderWidth: 2,
      tension: 0.25
    }
  ]);
}

// Сразу показываем локальные данные, затем обновляем их с GitHub.
showClimate(climateBackup.monthlyAvg);
statusLine.textContent = "Загрузка с GitHub…";
loadData();
