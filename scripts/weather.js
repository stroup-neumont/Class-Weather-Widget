const DEFAULT_CITY = 'Salt Lake City';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const todayWeather = document.getElementById('todayWeather');

const weatherBackgrounds = {
    'Clear': { day: 'clear-day', night: 'clear-night' },
    'Clouds': { day: 'clouds', night: 'clouds' },
    'Rain': { day: 'rain', night: 'rain' },
    'Drizzle': { day: 'rain', night: 'rain' },
    'Thunderstorm': { day: 'thunderstorm', night: 'thunderstorm' },
    'Snow': { day: 'snow', night: 'snow' },
    'Mist': { day: 'mist', night: 'mist' },
    'Fog': { day: 'mist', night: 'mist' },
    'Haze': { day: 'mist', night: 'mist' }
};

document.addEventListener('DOMContentLoaded', () => {
    const lastCity = localStorage.getItem('lastCity') || DEFAULT_CITY;
    cityInput.value = lastCity;
    
    fetchWeather(lastCity);
    
    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
});

function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
        localStorage.setItem('lastCity', city);
    } else {
        showError('Please enter a city name');
    }
}

async function fetchWeather(city) {
    showLoading();
    hideError();
    
    try {
        const url = `/api/weather?type=weather&city=${encodeURIComponent(city)}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found. Please check the spelling and try again.');
            } else {
                throw new Error('Unable to fetch weather data. Please try again later.');
            }
        }
        
        const data = await response.json();
        displayWeather(data);
        updateBackground(data.weather[0].main, data.weather[0].icon);
        
    } catch (err) {
        showError(err.message);
        hideLoading();
    }
}

function displayWeather(data) {
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('currentDate').textContent = formatDate(new Date());
    
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    document.getElementById('weatherIcon').src = iconUrl;
    document.getElementById('weatherIcon').alt = data.weather[0].description;
    document.getElementById('currentTemp').textContent = `${Math.round(data.main.temp)}°F`;
    document.getElementById('weatherDesc').textContent = data.weather[0].description;
    
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°F`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(data.wind.speed)} mph`;
    document.getElementById('visibility').textContent = `${Math.round(data.visibility / 1609.34)} mi`;
    
    const sunrise = new Date(data.sys.sunrise * 1000);
    const sunset = new Date(data.sys.sunset * 1000);
    document.getElementById('sunrise').textContent = formatTime(sunrise);
    document.getElementById('sunset').textContent = formatTime(sunset);
    
    todayWeather.style.display = 'block';
    hideLoading();
}

function updateBackground(weatherMain, iconCode) {
    const isNight = iconCode.includes('n');
    const backgrounds = weatherBackgrounds[weatherMain] || weatherBackgrounds['Clear'];
    const backgroundClass = isNight ? backgrounds.night : backgrounds.day;
    
    document.body.className = '';
    
    document.body.classList.add(backgroundClass);
}

function formatDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
    });
}

function showLoading() {
    loading.style.display = 'block';
    todayWeather.style.display = 'none';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError(message) {
    error.textContent = `⚠️ ${message}`;
    error.style.display = 'block';
}

function hideError() {
    error.style.display = 'none';
}

window.addEventListener('load', () => {
    const elements = document.querySelectorAll('.detail-card, .sun-card');
    elements.forEach((el, index) => {
        el.style.animationDelay = `${index * 0.1}s`;
        el.classList.add('bounce-in');
    });
});