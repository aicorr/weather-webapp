class WeatherApp {
    constructor() {
        this.currentUnits = 'metric'; // metric or imperial
        this.currentCity = '';
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.elements = {
            cityInput: document.getElementById('cityInput'),
            searchBtn: document.getElementById('searchBtn'),
            unitToggle: document.getElementById('unitToggle'),
            suggestions: document.getElementById('suggestions'),
            weatherResults: document.getElementById('weatherResults'),
            loading: document.getElementById('loading'),
            error: document.getElementById('error'),
            errorText: document.getElementById('errorText'),
            retryBtn: document.getElementById('retryBtn'),
            
            // Weather display elements
            cityName: document.getElementById('cityName'),
            temperature: document.getElementById('temperature'),
            weatherIcon: document.getElementById('weatherIcon'),
            description: document.getElementById('description'),
            feelsLike: document.getElementById('feelsLike'),
            humidity: document.getElementById('humidity'),
            windSpeed: document.getElementById('windSpeed'),
            pressure: document.getElementById('pressure'),
            forecastContainer: document.getElementById('forecastContainer')
        };
    }

    bindEvents() {
        // Search functionality
        this.elements.searchBtn.addEventListener('click', () => this.handleSearch());
        this.elements.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        
        // Unit toggle
        this.elements.unitToggle.addEventListener('click', () => this.toggleUnits());
        
        // Retry functionality
        this.elements.retryBtn.addEventListener('click', () => this.handleSearch());
        
        // City input for suggestions
        this.elements.cityInput.addEventListener('input', (e) => {
            this.handleCityInput(e.target.value);
        });
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.elements.suggestions.contains(e.target) && e.target !== this.elements.cityInput) {
                this.hideSuggestions();
            }
        });
    }

    async handleSearch() {
        const city = this.elements.cityInput.value.trim();
        
        if (!city) {
            this.showError('Please enter a city name');
            return;
        }

        this.currentCity = city;
        this.showLoading();
        this.hideSuggestions();

        try {
            await Promise.all([
                this.fetchCurrentWeather(city),
                this.fetchForecast(city)
            ]);
            
            this.showWeatherResults();
        } catch (error) {
            this.showError(error.message || 'Failed to fetch weather data');
        }
    }

    async fetchCurrentWeather(city) {
        const response = await fetch(`/api/weather/current/${encodeURIComponent(city)}?units=${this.currentUnits}`);
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error);
        }
        
        this.displayCurrentWeather(data.data);
    }

    async fetchForecast(city) {
        const response = await fetch(`/api/weather/forecast/${encodeURIComponent(city)}?units=${this.currentUnits}`);
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error);
        }
        
        this.displayForecast(data.data);
    }

    displayCurrentWeather(weather) {
        this.elements.cityName.textContent = `${weather.city}, ${weather.country}`;
        this.elements.temperature.textContent = `${weather.temperature}°`;
        this.elements.weatherIcon.src = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
        this.elements.weatherIcon.alt = weather.description;
        this.elements.description.textContent = weather.description;
        
        this.elements.feelsLike.textContent = `${weather.feelsLike}°`;
        this.elements.humidity.textContent = `${weather.humidity}%`;
        this.elements.windSpeed.textContent = this.currentUnits === 'metric' 
            ? `${weather.windSpeed} m/s` 
            : `${weather.windSpeed} mph`;
        this.elements.pressure.textContent = `${weather.pressure} hPa`;
    }

    displayForecast(forecast) {
        this.elements.forecastContainer.innerHTML = '';
        
        forecast.forecasts.forEach(day => {
            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            
            const date = new Date(day.timestamp * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            forecastItem.innerHTML = `
                <div class="forecast-date">${dayName}<br>${monthDay}</div>
                <img src="https://openweathermap.org/img/wn/${day.icon}.png" alt="${day.description}" class="forecast-icon">
                <div class="forecast-temp">${day.temperature}°</div>
                <div class="forecast-desc">${day.description}</div>
            `;
            
            this.elements.forecastContainer.appendChild(forecastItem);
        });
    }

    async handleCityInput(query) {
        if (query.length < 2) {
            this.hideSuggestions();
            return;
        }

        try {
            const response = await fetch(`/api/weather/search?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (data.success && data.data.length > 0) {
                this.showSuggestions(data.data);
            } else {
                this.hideSuggestions();
            }
        } catch (error) {
            this.hideSuggestions();
        }
    }

    showSuggestions(cities) {
        this.elements.suggestions.innerHTML = '';
        
        cities.forEach(city => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.textContent = city;
            item.addEventListener('click', () => {
                this.elements.cityInput.value = city;
                this.hideSuggestions();
                this.handleSearch();
            });
            
            this.elements.suggestions.appendChild(item);
        });
        
        this.elements.suggestions.classList.remove('hidden');
    }

    hideSuggestions() {
        this.elements.suggestions.classList.add('hidden');
    }

    toggleUnits() {
        this.currentUnits = this.currentUnits === 'metric' ? 'imperial' : 'metric';
        this.elements.unitToggle.textContent = this.currentUnits === 'metric' ? '°C' : '°F';
        
        // Refresh weather data with new units if we have a current city
        if (this.currentCity) {
            this.handleSearch();
        }
    }

    showLoading() {
        this.elements.loading.classList.remove('hidden');
        this.elements.weatherResults.classList.add('hidden');
        this.elements.error.classList.add('hidden');
    }

    showWeatherResults() {
        this.elements.loading.classList.add('hidden');
        this.elements.weatherResults.classList.remove('hidden');
        this.elements.error.classList.add('hidden');
    }

    showError(message) {
        this.elements.loading.classList.add('hidden');
        this.elements.weatherResults.classList.add('hidden');
        this.elements.error.classList.remove('hidden');
        this.elements.errorText.textContent = message;
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});