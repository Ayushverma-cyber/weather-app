import { useState } from 'react';

function App() {
  // API key from OpenWeatherMap
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
  // State for city input
  const [city, setCity] = useState('');

  // State for current weather data
  const [weather, setWeather] = useState(null);

  // State for 5-day forecast
  const [forecast, setForecast] = useState([]);

  // State for loading text
  const [loading, setLoading] = useState(false);

  // State for error messages
  const [error, setError] = useState('');

  // Function to get weather
  const getWeather = async () => {
    // Stop if input is empty
    if (!city.trim()) return;

    setLoading(true);
    setError('');

    try {
      // Current weather API
      const currentUrl =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

      const currentResponse = await fetch(currentUrl);
      const currentData = await currentResponse.json();

      // Invalid city
      if (Number(currentData.cod) !== 200) {
       setError(
  'City not found. Try a city name such as Delhi,IN or London,GB.'
);
        setWeather(null);
        setForecast([]);
        setLoading(false);
        return;
      }

      // Save current weather
      setWeather(currentData);

      // Forecast API (3-hour interval data)
      const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

      const forecastResponse = await fetch(forecastUrl);
      const forecastData = await forecastResponse.json();

      // Keep one item per day around noon
      const dailyForecast = forecastData.list.filter(item =>
        item.dt_txt.includes('12:00:00')
      );

      // First 5 days
      setForecast(dailyForecast.slice(0, 5));
      setCity(''); 
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Function to get weather by current location
const getLocationWeather = () => {
  if (!navigator.geolocation) {
    setError('Geolocation is not supported by your browser.');
    return;
  }

  navigator.geolocation.getCurrentPosition(async (position) => {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    setLoading(true);
    setError('');

    try {
      // Current weather by coordinates
      const currentUrl =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

      const currentResponse = await fetch(currentUrl);
      const currentData = await currentResponse.json();

      setWeather(currentData);

      // Forecast by coordinates
      const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

      const forecastResponse = await fetch(forecastUrl);
      const forecastData = await forecastResponse.json();

      const dailyForecast = forecastData.list.filter(item =>
        item.dt_txt.includes('12:00:00')
      );

      setForecast(dailyForecast.slice(0, 5));
    } catch (err) {
      setError('Unable to fetch location weather.');
    } finally {
      setLoading(false);
    }
  });
};

  return (
    <div className="app">
      <h1>Weather App</h1>

      {/* Input and button */}
      <div className="search-box">
        <input
          type="text"
         placeholder="Enter city (e.g., Delhi,IN or London,GB)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') getWeather();
          }}
        />

       <button onClick={getWeather}>Search</button>

<button onClick={getLocationWeather}>
  Use My Location
</button>
      </div>

      {/* Loading */}
      {loading && <p>Loading...</p>}

      {/* Error */}
      {error && <p className="error">{error}</p>}

      {/* Current Weather */}
      {weather && (
        <div className="weather-card">
          <h2>
            {weather.name}, {weather.sys.country}
          </h2>

          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt="weather icon"
          />

          <h3>{weather.main.temp}°C</h3>

          <p>{weather.weather[0].main}</p>
          <p>{weather.weather[0].description}</p>

          <p><strong>Humidity:</strong> {weather.main.humidity}%</p>
          <p><strong>Wind:</strong> {weather.wind.speed} m/s</p>
        </div>
      )}

      {/* 5-Day Forecast */}
      {forecast.length > 0 && (
        <div className="forecast">
          <h2>5-Day Forecast</h2>

          <div className="forecast-grid">
            {forecast.map((day, index) => (
              <div key={index} className="forecast-card">
                <p>
                  {new Date(day.dt_txt).toLocaleDateString('en-US', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>

                <img
                  src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
                  alt="forecast icon"
                />

                <p>{Math.round(day.main.temp)}°C</p>
                <p>{day.weather[0].main}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;