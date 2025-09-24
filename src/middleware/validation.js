const validateCity = (req, res, next) => {
    const { city } = req.params;
    
    if (!city || typeof city !== 'string') {
        return res.status(400).json({
            success: false,
            error: 'City name is required'
        });
    }
    
    if (city.trim().length < 2) {
        return res.status(400).json({
            success: false,
            error: 'City name must be at least 2 characters long'
        });
    }
    
    if (city.length > 100) {
        return res.status(400).json({
            success: false,
            error: 'City name is too long'
        });
    }
    
    // Sanitize city name
    req.params.city = city.trim();
    
    next();
};

module.exports = {
    validateCity
};