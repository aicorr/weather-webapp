const { WeatherError } = require('../utils/weatherService');

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    if (err instanceof WeatherError) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.message
        });
    }

    // Validation errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: 'Invalid input data'
        });
    }

    // Default error
    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'production' 
            ? 'Internal server error' 
            : err.message
    });
};

const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
};

module.exports = {
    errorHandler,
    notFound
};