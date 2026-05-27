import { Router } from "express";
import prisma from "../config/prisma.js";
import { geocodeLocation } from "../services/geocodingService.js";
import { getHistoricalWeather } from "../services/weatherService.js";
import { validateDateRange, validateLocation } from "../middleware/validation.js";
const router = Router();
// GET /api/records — list all records
router.get("/", async (_req, res, next) => {
    try {
        const records = await prisma.weatherRecord.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(records);
    }
    catch (err) {
        next(err);
    }
});
// GET /api/records/:id — single record
router.get("/:id", async (req, res, next) => {
    try {
        const id = String(req.params.id);
        const record = await prisma.weatherRecord.findUnique({ where: { id } });
        if (!record)
            return res.status(404).json({ error: "Record not found" });
        res.json(record);
    }
    catch (err) {
        next(err);
    }
});
// POST /api/records — create a record with location + date range
router.post("/", validateLocation, validateDateRange, async (req, res, next) => {
    try {
        const { location, startDate, endDate, notes } = req.body;
        const geo = await geocodeLocation(location);
        const start = new Date(startDate);
        const end = new Date(endDate);
        const startStr = start.toISOString().split("T")[0];
        const endStr = end.toISOString().split("T")[0];
        const weatherData = await getHistoricalWeather(geo.latitude, geo.longitude, startStr, endStr);
        const record = await prisma.weatherRecord.create({
            data: {
                locationName: geo.name,
                displayName: geo.displayName,
                latitude: geo.latitude,
                longitude: geo.longitude,
                startDate: start,
                endDate: end,
                weatherData: weatherData,
                notes: notes || null,
            },
        });
        res.status(201).json(record);
    }
    catch (err) {
        next(err);
    }
});
// PUT /api/records/:id — update a record
router.put("/:id", async (req, res, next) => {
    try {
        const id = String(req.params.id);
        const { notes, location, startDate, endDate } = req.body;
        const existing = await prisma.weatherRecord.findUnique({ where: { id } });
        if (!existing)
            return res.status(404).json({ error: "Record not found" });
        let updateData = {};
        if (notes !== undefined)
            updateData.notes = notes;
        const locationChanged = location && location.trim() !== existing.locationName;
        const startChanged = startDate && new Date(startDate).toISOString() !== existing.startDate.toISOString();
        const endChanged = endDate && new Date(endDate).toISOString() !== existing.endDate.toISOString();
        if (locationChanged || startChanged || endChanged) {
            const newStart = startDate ? new Date(startDate) : existing.startDate;
            const newEnd = endDate ? new Date(endDate) : existing.endDate;
            if (newStart > newEnd) {
                return res.status(400).json({ error: "startDate must be before endDate" });
            }
            const geo = location ? await geocodeLocation(location) : null;
            const lat = geo ? geo.latitude : existing.latitude;
            const lon = geo ? geo.longitude : existing.longitude;
            const startStr = newStart.toISOString().split("T")[0];
            const endStr = newEnd.toISOString().split("T")[0];
            const weatherData = await getHistoricalWeather(lat, lon, startStr, endStr);
            updateData = {
                ...updateData,
                locationName: geo ? geo.name : existing.locationName,
                displayName: geo ? geo.displayName : existing.displayName,
                latitude: lat,
                longitude: lon,
                startDate: newStart,
                endDate: newEnd,
                weatherData: weatherData,
            };
        }
        const updated = await prisma.weatherRecord.update({ where: { id }, data: updateData });
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
// DELETE /api/records/:id — delete a record
router.delete("/:id", async (req, res, next) => {
    try {
        const id = String(req.params.id);
        const existing = await prisma.weatherRecord.findUnique({ where: { id } });
        if (!existing)
            return res.status(404).json({ error: "Record not found" });
        await prisma.weatherRecord.delete({ where: { id } });
        res.json({ message: "Record deleted successfully" });
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=records.js.map