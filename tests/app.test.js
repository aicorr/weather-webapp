const request = require('supertest');
const app = require('../src/app');

// Mock the weather service to avoid API calls during testing
jest.mock('../src/utils/weatherService', () => ({
    getWeatherByCity: jest.fn(),
    getForecastByCity: jest.fn(),
    WeatherError: class WeatherError extends Error {
        constructor(message, statusCode = 500) {
            super(message);
            this.statusCode = statusCode;
        }
    }
}));

const { getWeatherByCity, getForecastByCity } = require('../src/utils/weatherService');

describe('Weather Dashboard API', () => {
    describe('GET /health', () => {
        it('should return health status', async () => {
            const response = await request(app).get('/health');
            
            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'healthy');
            expect(response.body).toHaveProperty('timestamp');
            expect(response.body).toHaveProperty('uptime');
        });
    });

    describe('GET /', () => {
        it('should serve the main HTML page', async () => {
            const response = await request(app).get('/');
            
            expect(response.status).toBe(200);
            expect(response.type).toBe('text/html');
        });
    });

    describe('GET /api/weather/current/:city', () => {
        beforeEach(() => {
            getWeatherByCity.mockClear();
        });

        it('should return current weather for valid city', async () => {
            const mockWeatherData = {
                city: 'London',
                country: 'GB',
                temperature: 20,
                description: 'clear sky',
                humidity: 65
            };

            getWeatherByCity.mockResolvedValue(mockWeatherData);

            const response = await request(app)
                .get('/api/weather/current/London');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toEqual(mockWeatherData);
            expect(getWeatherByCity).toHaveBeenCalledWith('London', 'metric');
        });

        it('should return 400 for invalid city name', async () => {
            const response = await request(app)
                .get('/api/weather/current/a');

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.error).toContain('at least 2 characters');
        });

        it('should handle weather service errors', async () => {
            const WeatherError = require('../src/utils/weatherService').WeatherError;
            getWeatherByCity.mockRejectedValue(new WeatherError('City not found', 404));

            const response = await request(app)
                .get('/api/weather/current/NonexistentCity');

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.error).toBe('City not found');
        });
    });

    describe('GET /api/weather/forecast/:city', () => {
        beforeEach(() => {
            getForecastByCity.mockClear();
        });

        it('should return forecast for valid city', async () => {
            const mockForecastData = {
                city: 'London',
                country: 'GB',
                forecasts: [
                    {
                        date: 'Mon Oct 30 2023',
                        temperature: 18,
                        description: 'partly cloudy'
                    }
                ]
            };

            getForecastByCity.mockResolvedValue(mockForecastData);

            const response = await request(app)
                .get('/api/weather/forecast/London');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toEqual(mockForecastData);
            expect(getForecastByCity).toHaveBeenCalledWith('London', 'metric');
        });

        it('should support imperial units', async () => {
            getForecastByCity.mockResolvedValue({});

            await request(app)
                .get('/api/weather/forecast/London?units=imperial');

            expect(getForecastByCity).toHaveBeenCalledWith('London', 'imperial');
        });
    });

    describe('GET /api/weather/search', () => {
        it('should return city suggestions', async () => {
            const response = await request(app)
                .get('/api/weather/search?q=Lon');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(Array.isArray(response.body.data)).toBe(true);
        });

        it('should return 400 for short query', async () => {
            const response = await request(app)
                .get('/api/weather/search?q=L');

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });
    });

    describe('404 handling', () => {
        it('should return 404 for non-existent routes', async () => {
            const response = await request(app)
                .get('/non-existent-route');

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
        });
    });
});