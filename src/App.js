import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [city, setCity] = useState("London");
  const [showModal, setShowModal] = useState(false);
  const [isDay, setIsDay] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Use your real WeatherAPI key
  const API_KEY = "dfa3f3a816dc45cb8af64920252208";
  const API_URL = "https://api.weatherapi.com/v1/current.json";
  const FORECAST_API_URL = "https://api.weatherapi.com/v1/forecast.json";

  // Fetch weather on mount
  useEffect(() => {
    fetchWeather("London");
  }, []);

  // ✅ Fetch current weather
  const fetchWeather = async (query) => {
  if (!query.trim()) {
    setError("Please enter a city name");
    return;
  }

  setLoading(true);
  setError("");
  try {
    const response = await fetch(
      `${API_URL}?key=${API_KEY}&q=${query}&aqi=yes`
    );
    const data = await response.json();

    console.log("Weather API response:", data); // 👈 Add this

    if (!response.ok || data.error) {
      throw new Error(data.error ? data.error.message : "Failed to fetch weather.");
    }

    setWeatherData(data);
    setIsDay(data.current.is_day === 1);
  } catch (err) {
    console.error("Weather fetch error:", err.message); // 👈 Add this
    setError(err.message);
  } finally {
    setLoading(false);
  }
};


  // ✅ Fetch 5-day forecast
  const fetchForecast = async (query) => {
    try {
      const response = await fetch(
        `${FORECAST_API_URL}?key=${API_KEY}&q=${query}&days=5&aqi=no&alerts=no`
      );
      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error ? data.error.message : "Failed to fetch forecast.");
      }

      setForecastData(data.forecast.forecastday);
      setShowModal(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSearch = () => {
    fetchWeather(city);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(`${latitude},${longitude}`);
        },
        () => {
          setError("Could not get your location. Please enter a city manually.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  return (
    <div className={`weather-app ${isDay ? "" : "night-theme"}`}>
      {/* 🔍 Search bar */}
      <div className="search-container">
        <input
          type="text"
          id="city-input"
          placeholder="Enter city name..."
          autoComplete="off"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button id="search-btn" onClick={handleSearch}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
        </button>
        <button id="location-btn" onClick={getCurrentLocation}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 10.5c0 6.6-6.75 11.25-6.75 11.25S5.25 17.1 5.25 10.5a7.5 7.5 0 0 1 15 0Z"
            />
          </svg>
        </button>
      </div>

      {/* ⏳ Loading */}
      {loading && <div className="loading">Loading weather data...</div>}

      {/* ⚠️ Error */}
      {error && (
        <div id="error-message" className="error-message">
          <p>{error}</p>
        </div>
      )}

      {/* 🌤 Weather Info */}
      {weatherData && !loading && (
        <>
          <div className="weather-info-container">
            <div className="weather-info">
              <div className="location-date">
                <h2 id="city-name">{weatherData.location.name}</h2>
                <p id="current-date">
                  {new Date(weatherData.location.localtime).toLocaleDateString(
                    "en-US",
                    {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>
              <div className="main-temp-section">
                <div className="temp-icon">
                  <img
                    id="weather-icon"
                    src={`https:${weatherData.current.condition.icon}`}
                    alt={weatherData.current.condition.text}
                  />
                  <span id="temperature">
                    {Math.round(weatherData.current.temp_c)}°C
                  </span>
                </div>
                <p id="weather-condition">
                  {weatherData.current.condition.text}
                </p>
              </div>
              <div className="additional-info">
                <div className="info-card">
                  <p>Wind</p>
                  <p id="wind-speed">{weatherData.current.wind_kph} km/h</p>
                </div>
                <div className="info-card">
                  <p>Humidity</p>
                  <p id="humidity">{weatherData.current.humidity}%</p>
                </div>
                <div className="info-card">
                  <p>Pressure</p>
                  <p id="pressure">{weatherData.current.pressure_mb} mb</p>
                </div>
                <div className="info-card">
                  <p>UV Index</p>
                  <p id="uv-index">{weatherData.current.uv}</p>
                </div>
                <div className="info-card">
                  <p>Cloud Cover</p>
                  <p id="cloud-cover">{weatherData.current.cloud}%</p>
                </div>
                <div className="info-card">
                  <p>Feels Like</p>
                  <p id="feels-like">
                    {Math.round(weatherData.current.feelslike_c)}°C
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 📅 Forecast button */}
          <div className="forecast-button-container">
            <button id="forecast-btn" onClick={() => fetchForecast(city)}>
              5-Day Forecast
            </button>
          </div>
        </>
      )}

      {/* 📅 Forecast modal */}
      {showModal && (
        <div id="forecast-modal" className="modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="close-button" onClick={closeModal}>
              &times;
            </span>
            <h3>5-Day Forecast</h3>
            <div id="forecast-cards" className="forecast-cards">
              {forecastData &&
                forecastData.map((day, index) => {
                  const date = new Date(day.date);
                  const dayName = date.toLocaleDateString("en-US", {
                    weekday: "short",
                  });

                  return (
                    <div key={index} className="forecast-card">
                      <h4>{dayName}</h4>
                      <img
                        src={`https:${day.day.condition.icon}`}
                        alt={day.day.condition.text}
                      />
                      <p>
                        {Math.round(day.day.maxtemp_c)}° /{" "}
                        {Math.round(day.day.mintemp_c)}°
                      </p>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
