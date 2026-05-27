import "dotenv/config";
import app from "./src/app.js";
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;
app.listen(PORT, () => {
    console.log(`Weather API server running on http://localhost:${PORT}`);
});
//# sourceMappingURL=server.js.map