import { Router } from "express";
import axios from "axios";
const router = Router();
// GET /api/youtube?location=...
router.get("/", async (req, res, next) => {
    try {
        const { location } = req.query;
        if (!location || typeof location !== "string") {
            return res.status(400).json({ error: "Location query parameter is required" });
        }
        const apiKey = process.env.YOUTUBE_API_KEY;
        // If no API key, return the search URL so users can visit manually
        if (!apiKey || apiKey === "your_youtube_api_key_here") {
            return res.json({
                videos: [],
                searchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(location + " travel weather")}`,
                message: "Add YOUTUBE_API_KEY to backend/.env to enable embedded videos",
            });
        }
        const { data } = await axios.get("https://www.googleapis.com/youtube/v3/search", {
            params: {
                part: "snippet",
                q: `${location} travel weather highlights`,
                type: "video",
                maxResults: 6,
                videoEmbeddable: true,
                key: apiKey,
            },
        });
        const videos = (data.items || []).map((item) => ({
            videoId: item.id.videoId,
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
            channelTitle: item.snippet.channelTitle,
            publishedAt: item.snippet.publishedAt,
        }));
        res.json({ videos, searchUrl: null, message: null });
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=youtube.js.map