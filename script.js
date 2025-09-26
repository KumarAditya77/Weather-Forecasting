const apiKey = 'f00c38e0279b7bc85480c3fe775d518c'; // Replace with your OpenWeatherMap API key
const weatherUrl = 'https://api.openweathermap.org/data/2.5/weather';
const forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';
const oneCallUrl = 'https://api.openweathermap.org/data/2.5/onecall';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const forecastBtn = document.getElementById('forecast-btn');
const weatherInfo = document.getElementById('weather-info');

// Weather icons mapping
const weatherIcons = {
    'clear sky': '☀️',
    'few clouds': '🌤️',
    'scattered clouds': '⛅',
    'broken clouds': '☁️',
    'shower rain': '🌦️',
    'rain': '🌧️',
    'thunderstorm': '⛈️',
    'snow': '❄️',
    'mist': '🌫️',
    'overcast clouds': '☁️',
    'haze': '🌫️',
    'fog': '🌫️'
};

// Function to get location name from coordinates using reverse geocoding
async function getLocationName(lat, lon) {
    try {
        if (apiKey === 'YOUR_API_KEY_HERE') {
            // For demo purposes, return a sample location name
            return 'Current Location';
        }
        
        const response = await fetch(`${weatherUrl}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
        const data = await response.json();
        return `${data.name}, ${data.sys.country}`;
    } catch (error) {
        console.log('Error getting location name:', error);
        return 'Current Location';
    }
}

// Function to fetch weather data
async function getWeatherData(city) {
    try {
        showLoading();
        
        // For demo purposes, if no API key is set, show sample data
        if (apiKey === 'YOUR_API_KEY_HERE') {
            showSampleData(city);
            return;
        }
        
        const response = await fetch(`${weatherUrl}?q=${city}&appid=${apiKey}&units=metric`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        displayWeatherData(data);
    } catch (error) {
        showError(error.message);
    }
}

// Function to show sample data for demo purposes
function showSampleData(city) {
    const sampleData = {
        name: city,
        sys: { country: 'US' },
        main: {
            temp: Math.floor(Math.random() * 30) + 10,
            feels_like: Math.floor(Math.random() * 30) + 10,
            humidity: Math.floor(Math.random() * 50) + 30,
            pressure: Math.floor(Math.random() * 50) + 1000
        },
        weather: [{
            description: ['clear sky', 'few clouds', 'scattered clouds', 'broken clouds', 'shower rain', 'rain'][Math.floor(Math.random() * 6)]
        }],
        wind: {
            speed: (Math.random() * 10 + 1).toFixed(1)
        },
        coord: {
            lat: 40.7128,
            lon: -74.0060
        }
    };
    
    setTimeout(() => {
        displayWeatherData(sampleData);
    }, 1000);
}

// Function to show sample forecast data
function showSampleForecast(city) {
    const sampleForecastData = {
        city: { name: city, country: 'US' },
        list: []
    };
    
    // Generate 30 days of sample forecast data
    const weatherTypes = ['clear sky', 'few clouds', 'scattered clouds', 'broken clouds', 'shower rain', 'rain'];
    const baseDate = new Date();
    
    for (let i = 0; i < 30; i++) {
        const date = new Date(baseDate);
        date.setDate(date.getDate() + i);
        
        sampleForecastData.list.push({
            dt: date.getTime() / 1000,
            main: {
                temp: Math.floor(Math.random() * 30) + 10,
                temp_min: Math.floor(Math.random() * 25) + 5,
                temp_max: Math.floor(Math.random() * 35) + 15,
                humidity: Math.floor(Math.random() * 50) + 30
            },
            weather: [{
                description: weatherTypes[Math.floor(Math.random() * weatherTypes.length)]
            }],
            wind: {
                speed: (Math.random() * 10 + 1).toFixed(1)
            }
        });
    }
    
    setTimeout(() => {
        displayForecastData(sampleForecastData);
    }, 1000);
}


// Function to create forecast container
function createForecastContainer() {
    const forecastContainer = document.createElement('div');
    forecastContainer.id = 'forecast-container';
    forecastContainer.className = 'forecast-container';
    document.body.appendChild(forecastContainer);
}

// Function to close forecast
function closeForecast() {
    const forecastContainer = document.getElementById('forecast-container');
    if (forecastContainer) {
        forecastContainer.style.display = 'none';
    }
}

// Function to show forecast loading
function showForecastLoading() {
    const forecastContainer = document.getElementById('forecast-container');
    if (!forecastContainer) {
        createForecastContainer();
    }
    
    forecastContainer.innerHTML = `
        <div class="forecast-header">
            <h3>Weather Forecast</h3>
            <button id="close-forecast" class="close-btn">✕</button>
        </div>
        <div class="forecast-loading">Loading 30-day forecast...</div>
    `;
    forecastContainer.style.display = 'block';
    
    document.getElementById('close-forecast').addEventListener('click', closeForecast);
}

// Function to show forecast error
function showForecastError(message) {
    const forecastContainer = document.getElementById('forecast-container');
    if (!forecastContainer) {
        createForecastContainer();
    }
    
    forecastContainer.innerHTML = `
        <div class="forecast-header">
            <h3>Weather Forecast</h3>
            <button id="close-forecast" class="close-btn">✕</button>
        </div>
        <div class="forecast-error">Error: ${message}. Please try again.</div>
    `;
    forecastContainer.style.display = 'block';
    
    document.getElementById('close-forecast').addEventListener('click', closeForecast);
}



// Event listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    } else {
        showError('Please enter a city name');
    }
});

locationBtn.addEventListener('click', () => {
    getCurrentLocationWeather();
});

forecastBtn.addEventListener('click', () => {
    const currentCity = document.getElementById('city-name');
    const cityName = currentCity ? currentCity.textContent.split(',')[0] : cityInput.value.trim();
    
    if (cityName) {
        getWeatherForecast(null, null, cityName);
    } else {
        showError('Please enter a city name or get current location weather first');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        } else {
            showError('Please enter a city name');
        }
    }
});

// Get weather for user's current location
function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    // Show loading state on location button
    locationBtn.classList.add('loading');
    locationBtn.innerHTML = '<span>🔄</span>';
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            getWeatherByCoords(lat, lon);
            
            // Reset location button
            locationBtn.classList.remove('loading');
            locationBtn.innerHTML = '<span>📍</span>';
        },
        (error) => {
            console.log('Geolocation error:', error);
            let errorMessage = 'Unable to get your location';
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Location access denied by user';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Location information unavailable';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Location request timed out';
                    break;
                default:
                    errorMessage = 'An unknown error occurred while getting location';
                    break;
            }
            
            showError(errorMessage);
            
            // Reset location button
            locationBtn.classList.remove('loading');
            locationBtn.innerHTML = '<span>📍</span>';
            
            // Default to a popular city if geolocation fails
            getWeatherData('New York');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Function to get weather by coordinates
async function getWeatherByCoords(lat, lon) {
    try {
        showLoading();
        
        // For demo purposes, if no API key is set, show sample data
        if (apiKey === 'YOUR_API_KEY_HERE') {
            const locationName = await getLocationName(lat, lon);
            showSampleData(locationName);
            return;
        }
        
        const response = await fetch(`${weatherUrl}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
        
        if (!response.ok) {
            throw new Error('Location not found');
        }
        
        const data = await response.json();
        displayWeatherData(data);
    } catch (error) {
        showError(error.message);
    }
}

// Function to get weather forecast
async function getWeatherForecast(lat, lon, city = null) {
    try {
        showForecastLoading();
        
        if (apiKey === 'YOUR_API_KEY_HERE') {
            showSampleForecast(city || 'Current Location');
            return;
        }
        
        // Get 5-day forecast (3-hour intervals)
        const response = await fetch(`${forecastUrl}?${city ? `q=${city}` : `lat=${lat}&lon=${lon}`}&appid=${apiKey}&units=metric`);
        
        if (!response.ok) {
            throw new Error('Forecast data not available');
        }
        
        const data = await response.json();
        displayForecastData(data);
    } catch (error) {
        showForecastError(error.message);
    }
}

// Initialize the app with current location weather
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// Initialize the app
function initializeApp() {
    getCurrentLocationWeather();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    setupQuickLocationButtons();
    setupFeatureInteractions();
}

// Update current time display
function updateCurrentTime() {
    const currentTimeElement = document.getElementById('current-time');
    if (currentTimeElement) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        currentTimeElement.textContent = now.toLocaleDateString('en-US', options);
    }
}

// Setup quick location buttons
function setupQuickLocationButtons() {
    const quickLocationBtns = document.querySelectorAll('.quick-location-btn');
    quickLocationBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.getAttribute('data-city');
            if (city) {
                // Add visual feedback
                btn.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    btn.style.transform = '';
                }, 150);
                
                cityInput.value = city;
                getWeatherData(city);
            }
        });
    });
}

// Setup feature interactions
function setupFeatureInteractions() {
    const features = document.querySelectorAll('.feature');
    features.forEach(feature => {
        feature.addEventListener('click', () => {
            // Add ripple effect
            const ripple = document.createElement('div');
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 255, 255, 0.6)';
            ripple.style.transform = 'scale(0)';
            ripple.style.animation = 'ripple 0.6s linear';
            ripple.style.left = '50%';
            ripple.style.top = '50%';
            ripple.style.width = '20px';
            ripple.style.height = '20px';
            ripple.style.marginLeft = '-10px';
            ripple.style.marginTop = '-10px';
            
            feature.style.position = 'relative';
            feature.style.overflow = 'hidden';
            feature.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// Enhanced loading states
function showLoading() {
    weatherInfo.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p>Getting weather data...</p>
        </div>
    `;
}

// Enhanced error display
function showError(message) {
    weatherInfo.innerHTML = `
        <div class="error">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${message}</p>
        </div>
    `;
}

// Enhanced weather display with animations
function displayWeatherData(data) {
    const weatherIcon = weatherIcons[data.weather[0].description.toLowerCase()] || '🌤️';
    const cityName = data.name;
    const country = data.sys.country;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed;
    const pressure = data.main.pressure;
    const feelsLike = Math.round(data.main.feels_like);
    
    // Get weather condition for animations
    const weatherCondition = getWeatherCondition(description);
    const animatedIcon = getWeatherIcon(weatherCondition);
    
    // Update background based on weather
    updateBackground(description);
    
    // Create particle effects
    createWeatherParticles(weatherCondition);
    
    weatherInfo.innerHTML = `
        <div class="weather-main">
            <div class="weather-icon ${weatherCondition}">${animatedIcon}</div>
            <div class="weather-info">
                <h2 id="city-name">${cityName}, ${country}</h2>
                <p>${description}</p>
                <div class="temperature">${temperature}°C</div>
                <p>Feels like ${feelsLike}°C</p>
            </div>
        </div>
        
        <div class="weather-details">
            <div class="weather-detail">
                <div class="weather-detail-label">Humidity</div>
                <div class="weather-detail-value">${humidity}%</div>
            </div>
            <div class="weather-detail">
                <div class="weather-detail-label">Wind Speed</div>
                <div class="weather-detail-value">${windSpeed} m/s</div>
            </div>
            <div class="weather-detail">
                <div class="weather-detail-label">Pressure</div>
                <div class="weather-detail-value">${pressure} hPa</div>
            </div>
            <div class="weather-detail">
                <div class="weather-detail-label">Feels Like</div>
                <div class="weather-detail-value">${feelsLike}°C</div>
            </div>
        </div>
    `;
    
    // Add enhanced entrance animation
    const weatherCard = document.querySelector('.weather-card');
    if (weatherCard) {
        weatherCard.style.animation = 'none';
        weatherCard.style.opacity = '0';
        weatherCard.style.transform = 'translateY(30px) scale(0.95)';
        
        setTimeout(() => {
            weatherCard.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            weatherCard.style.opacity = '1';
            weatherCard.style.transform = 'translateY(0) scale(1)';
        }, 100);
    }
}

// Helper function to get weather condition class
function getWeatherCondition(description) {
    const lowerDescription = description.toLowerCase();
    if (lowerDescription.includes('clear') || lowerDescription.includes('sunny')) {
        return 'sunny';
    } else if (lowerDescription.includes('cloud')) {
        return 'cloudy';
    } else if (lowerDescription.includes('rain') || lowerDescription.includes('drizzle')) {
        return 'rainy';
    } else if (lowerDescription.includes('snow')) {
        return 'snowy';
    } else if (lowerDescription.includes('thunder') || lowerDescription.includes('storm')) {
        return 'stormy';
    } else {
        return 'cloudy';
    }
}

// Helper function to get weather icon
function getWeatherIcon(condition) {
    const icons = {
        'sunny': '☀️',
        'cloudy': '☁️',
        'rainy': '🌧️',
        'snowy': '❄️',
        'stormy': '⛈️'
    };
    return icons[condition] || '🌤️';
}

// Function to create weather particle effects
function createWeatherParticles(condition) {
    // Remove existing particles
    const existingParticles = document.querySelector('.weather-particles');
    if (existingParticles) {
        existingParticles.remove();
    }
    
    // Create particle container
    const particleContainer = document.createElement('div');
    particleContainer.className = 'weather-particles';
    document.body.appendChild(particleContainer);
    
    // Create particles based on weather condition
    if (condition === 'rainy' || condition === 'stormy') {
        createRainParticles(particleContainer, condition === 'stormy' ? 100 : 50);
    } else if (condition === 'snowy') {
        createSnowParticles(particleContainer, 30);
    }
}

// Function to create rain particles
function createRainParticles(container, count) {
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle rain';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 2 + 's';
        particle.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
        container.appendChild(particle);
    }
}

// Function to create snow particles
function createSnowParticles(container, count) {
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle snow';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 3 + 's';
        particle.style.animationDuration = (Math.random() * 2 + 2) + 's';
        container.appendChild(particle);
    }
}

// Enhanced background update based on weather
function updateBackground(weatherDescription) {
    const body = document.body;
    const lowerDescription = weatherDescription.toLowerCase();
    
    // Remove existing weather classes
    body.classList.remove('weather-sunny', 'weather-cloudy', 'weather-rainy', 'weather-snowy');
    
    // Add weather-specific class and update gradient
    if (lowerDescription.includes('clear') || lowerDescription.includes('sunny')) {
        body.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
        body.classList.add('weather-sunny');
    } else if (lowerDescription.includes('cloud')) {
        body.style.background = 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
        body.classList.add('weather-cloudy');
    } else if (lowerDescription.includes('rain') || lowerDescription.includes('shower')) {
        body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        body.classList.add('weather-rainy');
    } else if (lowerDescription.includes('snow')) {
        body.style.background = 'linear-gradient(135deg, #e6ddd4 0%, #d5def5 100%)';
        body.classList.add('weather-snowy');
    } else {
        body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
}

// Enhanced forecast display with detailed weather information
function displayForecastData(data) {
    const forecastContainer = document.getElementById('forecast-container');
    if (!forecastContainer) return;
    
    const cityName = data.city ? data.city.name : 'Unknown Location';
    const country = data.sys ? data.sys.country : '';
    
    let forecastHTML = `
        <div class="forecast-header">
            <div class="forecast-title-section">
                <h3 class="forecast-title">30-Day Weather Forecast</h3>
                <p class="forecast-subtitle">${cityName}${country ? ', ' + country : ''}</p>
            </div>
            <div class="forecast-controls">
                <button class="forecast-control-btn" onclick="toggleForecastView()" title="Toggle View">
                    <i class="fas fa-th-large"></i>
                </button>
                <button class="close-btn" onclick="closeForecast()" title="Close Forecast">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
        
        <div class="forecast-summary">
            <div class="summary-item">
                <div class="summary-icon">🌡️</div>
                <div class="summary-content">
                    <div class="summary-label">Avg Temperature</div>
                    <div class="summary-value" id="avg-temp">--°C</div>
                </div>
            </div>
            <div class="summary-item">
                <div class="summary-icon">💧</div>
                <div class="summary-content">
                    <div class="summary-label">Avg Humidity</div>
                    <div class="summary-value" id="avg-humidity">--%</div>
                </div>
            </div>
            <div class="summary-item">
                <div class="summary-icon">💨</div>
                <div class="summary-content">
                    <div class="summary-label">Avg Wind Speed</div>
                    <div class="summary-value" id="avg-wind">-- m/s</div>
                </div>
            </div>
            <div class="summary-item">
                <div class="summary-icon">☀️</div>
                <div class="summary-content">
                    <div class="summary-label">Sunny Days</div>
                    <div class="summary-value" id="sunny-days">--</div>
                </div>
            </div>
        </div>
        
        <div class="forecast-grid" id="forecast-grid">
    `;
    
    // Generate detailed forecast data
    const forecastData = [];
    let totalTemp = 0, totalHumidity = 0, totalWind = 0, sunnyDaysCount = 0;
    
    for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        
        // Generate realistic weather patterns
        const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
        const seasonalTemp = 15 + 15 * Math.sin((dayOfYear / 365) * 2 * Math.PI - Math.PI/2);
        const tempVariation = (Math.random() - 0.5) * 10;
        const temp = Math.round(seasonalTemp + tempVariation);
        
        const conditions = [
            { name: 'sunny', icon: '☀️', humidity: 40 + Math.random() * 20, wind: 2 + Math.random() * 3 },
            { name: 'partly cloudy', icon: '⛅', humidity: 50 + Math.random() * 25, wind: 3 + Math.random() * 4 },
            { name: 'cloudy', icon: '☁️', humidity: 60 + Math.random() * 30, wind: 4 + Math.random() * 5 },
            { name: 'rainy', icon: '🌧️', humidity: 75 + Math.random() * 20, wind: 5 + Math.random() * 6 },
            { name: 'stormy', icon: '⛈️', humidity: 85 + Math.random() * 10, wind: 8 + Math.random() * 7 }
        ];
        
        // Weight conditions based on temperature
        let conditionWeights;
        if (temp > 25) {
            conditionWeights = [0.4, 0.3, 0.2, 0.08, 0.02];
        } else if (temp > 15) {
            conditionWeights = [0.3, 0.3, 0.25, 0.12, 0.03];
        } else if (temp > 5) {
            conditionWeights = [0.2, 0.25, 0.3, 0.2, 0.05];
        } else {
            conditionWeights = [0.1, 0.2, 0.35, 0.25, 0.1];
        }
        
        const randomValue = Math.random();
        let cumulativeWeight = 0;
        let selectedCondition = conditions[0];
        
        for (let j = 0; j < conditions.length; j++) {
            cumulativeWeight += conditionWeights[j];
            if (randomValue <= cumulativeWeight) {
                selectedCondition = conditions[j];
                break;
            }
        }
        
        const humidity = Math.round(selectedCondition.humidity);
        const windSpeed = (selectedCondition.wind + Math.random() * 2).toFixed(1);
        const pressure = Math.round(1000 + Math.random() * 30);
        const uvIndex = Math.round(Math.random() * 11);
        
        // Calculate "feels like" temperature
        const feelsLike = temp + (humidity > 70 ? 2 : 0) + (parseFloat(windSpeed) > 5 ? -2 : 0);
        
        const dayData = {
            date: date,
            temp: temp,
            feelsLike: Math.round(feelsLike),
            condition: selectedCondition.name,
            icon: selectedCondition.icon,
            humidity: humidity,
            windSpeed: windSpeed,
            pressure: pressure,
            uvIndex: uvIndex
        };
        
        forecastData.push(dayData);
        totalTemp += temp;
        totalHumidity += humidity;
        totalWind += parseFloat(windSpeed);
        if (selectedCondition.name === 'sunny') sunnyDaysCount++;
        
        // Get day name
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        forecastHTML += `
            <div class="forecast-item" data-date="${date.toISOString()}">
                <div class="forecast-date-header">
                    <div class="forecast-day">${dayName}</div>
                    <div class="forecast-date">${monthDay}</div>
                </div>
                <div class="forecast-main">
                    <div class="forecast-icon">${selectedCondition.icon}</div>
                    <div class="forecast-temp-main">
                        <div class="forecast-temp">${temp}°C</div>
                        <div class="forecast-feels-like">Feels like ${Math.round(feelsLike)}°C</div>
                    </div>
                </div>
                <div class="forecast-details">
                    <div class="forecast-condition">${selectedCondition.name}</div>
                    <div class="forecast-metrics">
                        <div class="forecast-metric">
                            <span class="metric-icon">💧</span>
                            <span class="metric-value">${humidity}%</span>
                        </div>
                        <div class="forecast-metric">
                            <span class="metric-icon">💨</span>
                            <span class="metric-value">${windSpeed} m/s</span>
                        </div>
                        <div class="forecast-metric">
                            <span class="metric-icon">🌡️</span>
                            <span class="metric-value">${pressure} hPa</span>
                        </div>
                        <div class="forecast-metric">
                            <span class="metric-icon">☀️</span>
                            <span class="metric-value">UV ${uvIndex}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    forecastHTML += '</div>';
    forecastContainer.innerHTML = forecastHTML;
    
    // Update summary statistics
    document.getElementById('avg-temp').textContent = Math.round(totalTemp / 30) + '°C';
    document.getElementById('avg-humidity').textContent = Math.round(totalHumidity / 30) + '%';
    document.getElementById('avg-wind').textContent = (totalWind / 30).toFixed(1) + ' m/s';
    document.getElementById('sunny-days').textContent = sunnyDaysCount;
    
    // Store forecast data for view toggling
    forecastContainer.forecastData = forecastData;
    
    // Show forecast container with animation
    forecastContainer.style.display = 'block';
    forecastContainer.style.opacity = '0';
    forecastContainer.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        forecastContainer.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        forecastContainer.style.opacity = '1';
        forecastContainer.style.transform = 'translateY(0)';
        forecastContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Toggle forecast view function
function toggleForecastView() {
    const forecastContainer = document.getElementById('forecast-container');
    const forecastGrid = document.getElementById('forecast-grid');
    
    if (!forecastGrid) return;
    
    // Toggle between grid and list view
    if (forecastGrid.classList.contains('forecast-list-view')) {
        forecastGrid.classList.remove('forecast-list-view');
        forecastGrid.classList.add('forecast-grid-view');
    } else {
        forecastGrid.classList.remove('forecast-grid-view');
        forecastGrid.classList.add('forecast-list-view');
    }
}

// Add CSS animation for ripple effect
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .weather-sunny .floating-element {
        opacity: 0.2;
        animation-duration: 4s;
    }
    
    .weather-cloudy .floating-element {
        opacity: 0.1;
        animation-duration: 8s;
    }
    
    .weather-rainy .floating-element {
        opacity: 0.15;
        animation-duration: 6s;
    }
    
    .weather-snowy .floating-element {
        opacity: 0.25;
        animation-duration: 10s;
    }
`;
document.head.appendChild(style);
