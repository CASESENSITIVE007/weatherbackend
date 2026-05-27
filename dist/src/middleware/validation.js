export function validateDateRange(req, res, next) {
    const { startDate, endDate } = req.body ?? {};
    if (!startDate || !endDate) {
        return res.status(400).json({ error: "startDate and endDate are required" });
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime())) {
        return res.status(400).json({ error: "Invalid startDate format. Use YYYY-MM-DD" });
    }
    if (isNaN(end.getTime())) {
        return res.status(400).json({ error: "Invalid endDate format. Use YYYY-MM-DD" });
    }
    if (start > end) {
        return res.status(400).json({ error: "startDate must be before or equal to endDate" });
    }
    // Open-Meteo archive starts from 1940-01-01
    const minDate = new Date("1940-01-01");
    if (start < minDate) {
        return res.status(400).json({ error: "startDate cannot be before 1940-01-01" });
    }
    // Cannot fetch future data from archive (allow up to yesterday)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (end > yesterday) {
        return res.status(400).json({
            error: `endDate cannot be in the future. Maximum allowed: ${yesterday.toISOString().split("T")[0]}`,
        });
    }
    // Max 1-year range to keep response size reasonable
    const diffDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 365) {
        return res.status(400).json({ error: "Date range cannot exceed 365 days" });
    }
    next();
}
export function validateLocation(req, res, next) {
    const location = req.body?.location || req.query?.location;
    if (!location || typeof location !== "string" || location.trim().length < 2) {
        return res.status(400).json({ error: "A valid location (min 2 characters) is required" });
    }
    next();
}
//# sourceMappingURL=validation.js.map