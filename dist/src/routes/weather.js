import { Router } from "express";
import { geocodeLocation } from "../services/geocodingService.js";
import { getCurrentAndForecast } from "../services/weatherService.js";
import { validateLocation } from "../middleware/validation.js";
const router = Router();
// GET /api/weather/search?location=...
router.get("/search", validateLocation, async (req, res, next) => {
    try {
        const location = req.query.location;
        const geo = await geocodeLocation(location);
        const weather = await getCurrentAndForecast(geo.latitude, geo.longitude);
        res.json({
            location: {
                name: geo.name,
                displayName: geo.displayName,
                latitude: geo.latitude,
                longitude: geo.longitude,
                country: geo.country,
                countryCode: geo.countryCode,
            },
            ...weather,
        });
    }
    catch (err) {
        next(err);
    }
});
// GET /api/weather/search-by-coords?lat=...&lon=...
router.get("/search-by-coords", async (req, res, next) => {
    try {
        const lat = parseFloat(req.query.lat);
        const lon = parseFloat(req.query.lon);
        if (isNaN(lat) || isNaN(lon)) {
            return res.status(400).json({ error: "Valid lat and lon query parameters are required" });
        }
        const geo = await geocodeLocation(`${lat},${lon}`);
        const weather = await getCurrentAndForecast(lat, lon);
        res.json({
            location: {
                name: geo.name,
                displayName: geo.displayName,
                latitude: lat,
                longitude: lon,
                country: geo.country,
                countryCode: geo.countryCode,
            },
            ...weather,
        });
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=weather.js.map