const axios = require('axios');

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

if (!OPENWEATHER_API_KEY) {
    throw new Error('OPENWEATHER_API_KEY environment variable is required');
}

class WeatherError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'WeatherError';
    }
}

const handleApiError = (error) => {
    if (error.response) {
        const { status, data } = error.response;
        switch (status) {
            case 404:
                throw new WeatherError('City not found', 404);
            case 401:
                throw new WeatherError('Invalid API key', 401);
            case 429:
                throw new WeatherError('API rate limit exceeded', 429);
            default:
                throw new WeatherError(data.message || 'Weather service error', status);
        }
    }
    throw new WeatherError('Unable to connect to weather service', 503);
};

const getWeatherByCity = async (city, units = 'metric') => {
    try {
        const response = await axios.get(`${BASE_URL}/weather`, {
            params: {
                q: city,
                appid: OPENWEATHER_API_KEY,
                units
            },
            timeout: 10000
        });

        const data = response.data;
        
        return {
            city: data.name,
            country: data.sys.country,
            temperature: Math.round(data.main.temp),
            feelsLike: Math.round(data.main.feels_like),
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            description: data.weather[0].description,
            main: data.weather[0].main,
            icon: data.weather[0].icon,
            windSpeed: data.wind.speed,
            windDirection: data.wind.deg,
            visibility: data.visibility,
            sunrise: data.sys.sunrise,
            sunset: data.sys.sunset,
            timezone: data.timezone,
            units
        };
    } catch (error) {
        handleApiError(error);
    }
};

const getForecastByCity = async (city, units = 'metric') => {
    try {
        const response = await axios.get(`${BASE_URL}/forecast`, {
            params: {
                q: city,
                appid: OPENWEATHER_API_KEY,
                units
            },
            timeout: 10000
        });

        const data = response.data;
        
        // Group forecast by day (take one forecast per day around noon)
        const dailyForecasts = [];
        const processedDays = new Set();
        
        data.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateStr = date.toDateString();
            const hour = date.getHours();
            
            // Take forecast around noon (12:00) for each day
            if (!processedDays.has(dateStr) && (hour >= 11 && hour <= 13)) {
                dailyForecasts.push({
                    date: dateStr,
                    timestamp: item.dt,
                    temperature: Math.round(item.main.temp),
                    tempMin: Math.round(item.main.temp_min),
                    tempMax: Math.round(item.main.temp_max),
                    humidity: item.main.humidity,
                    description: item.weather[0].description,
                    main: item.weather[0].main,
                    icon: item.weather[0].icon,
                    windSpeed: item.wind.speed,
                    windDirection: item.wind.deg
                });
                processedDays.add(dateStr);
            }
        });

        return {
            city: data.city.name,
            country: data.city.country,
            forecasts: dailyForecasts.slice(0, 5), // 5-day forecast
            units
        };
    } catch (error) {
        handleApiError(error);
    }
};

module.exports = {
    getWeatherByCity,
    getForecastByCity,
    WeatherError
};