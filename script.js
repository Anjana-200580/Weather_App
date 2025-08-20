const apiKey = "b98ee76184ae5438837686c31ddb60f7";
function formatCondition(description) {
  const map = {
    "clear sky": "Sunny ☀️",
    "few clouds": "Partly Cloudy 🌤",
    "scattered clouds": "Cloudy ⛅",
    "broken clouds": "Cloudy ☁️",
    "overcast clouds": "Overcast ☁️",
    "light rain": "Light Rain 🌦",
    "moderate rain": "Rainy 🌧",
    "heavy intensity rain": "Heavy Rain 🌧",
    "thunderstorm": "Thunderstorm ⛈",
    "snow": "Snowy ❄️",
    "mist": "Misty 🌫",
    "haze": "Hazy 🌁"
  };
  return map[description] || description;
}
function applyTheme(condition) {
  const body = document.body;
  body.className = ""; 

  if (condition.includes("clear")) {
    body.classList.add("sunny");
  } else if (condition.includes("cloud")) {
    body.classList.add("cloudy");
  } else if (condition.includes("rain")) {
    body.classList.add("rainy");
  } else if (condition.includes("snow")) {
    body.classList.add("snowy");
  } else if (condition.includes("thunderstorm")) {
    body.classList.add("thunderstorm");
  }
}

// Create weather card HTML
function createWeatherCard(data) {
  return `
    <div class="weather-card">
      <h3>${data.name}, ${data.sys.country}</h3>
      <p>🌡 Temp: ${data.main.temp}°C</p>
      <p>💧 Humidity: ${data.main.humidity}%</p>
      <p>☁ Condition: ${formatCondition(data.weather[0].description)}</p>
    </div>
  `;
}

// Fetch weather data
async function fetchWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("City not found");
    return await response.json();
  } catch (err) {
    return { error: err.message };
  }
}

// Show weather for one city
async function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return;

  const data = await fetchWeather(city);
  const result = document.getElementById("weatherResult");

  if (data.error) {
    result.innerHTML = `<p style="color: #ff6b6b;">❌ ${data.error}</p>`;
  } else {
    result.innerHTML = createWeatherCard(data);
    applyTheme(data.weather[0].description.toLowerCase());
  }
}

// Compare two cities
async function compareWeather() {
  const city1 = document.getElementById("city1").value.trim();
  const city2 = document.getElementById("city2").value.trim();
  if (!city1 || !city2) return;

  const data1 = await fetchWeather(city1);
  const data2 = await fetchWeather(city2);

  let html = "";
  if (!data1.error) html += createWeatherCard(data1);
  if (!data2.error) html += createWeatherCard(data2);

  document.getElementById("comparison").innerHTML = html || `<p style="color: #ff6b6b;">❌ Invalid cities entered.</p>`;

  if (!data1.error) applyTheme(data1.weather[0].description.toLowerCase());
  else if (!data2.error) applyTheme(data2.weather[0].description.toLowerCase());
}

// Save city to localStorage
function saveCity() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return;

  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  if (!favorites.includes(city)) {
    favorites.push(city);
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }
  loadFavorites();
}

// Load favorites
function loadFavorites() {
  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  const list = favorites
    .map(city => `<button class="fav-btn" data-city="${city}">${city}</button>`)
    .join(" ");
  document.getElementById("favoritesList").innerHTML = list || "No favorites yet.";

  document.querySelectorAll(".fav-btn").forEach(btn => {
    btn.addEventListener("click", () => showFavorite(btn.dataset.city));
  });
}

function showFavorite(city) {
  document.getElementById("cityInput").value = city;
  getWeather();
}

// Attach event listeners instead of inline onclick
document.getElementById("getWeatherBtn").addEventListener("click", getWeather);
document.getElementById("saveCityBtn").addEventListener("click", saveCity);
document.getElementById("compareBtn").addEventListener("click", compareWeather);

// On page load
loadFavorites();

