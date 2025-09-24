const express = require('express');
const { getWeatherByCity, getForecastByCity } = require('../utils/weatherService');
const { validateCity } = require('../middleware/validation');
const router = express.Router();

// Get current weather by city name
router.get('/current/:city', validateCity, async (req, res, next) => {
    try {
        const { city } = req.params;
        const { units = 'metric' } = req.query;
        
        const weather = await getWeatherByCity(city, units);
        
        res.json({
            success: true,
            data: weather,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

// Get 5-day forecast by city name
router.get('/forecast/:city', validateCity, async (req, res, next) => {
    try {
        const { city } = req.params;
        const { units = 'metric' } = req.query;
        
        const forecast = await getForecastByCity(city, units);
        
        res.json({
            success: true,
            data: forecast,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
});

// Search cities (for autocomplete feature)
router.get('/search', async (req, res, next) => {
    try {
        const { q } = req.query;
        
        if (!q || q.trim().length < 2) {
            return res.status(400).json({
                success: false,
                error: 'Search query must be at least 2 characters long'
            });
        }

        // Simple city suggestions - in a real app, you'd use a proper geocoding API
        const suggestions = [
            'New York, US',
            'London, GB', 
            'Paris, FR',
            'Tokyo, JP',
            'Sydney, AU'
        ].filter(city => city.toLowerCase().includes(q.toLowerCase()));

        res.json({
            success: true,
            data: suggestions
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;