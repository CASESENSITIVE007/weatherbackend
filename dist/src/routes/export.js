import { Router } from "express";
import PDFDocument from "pdfkit";
import prisma from "../config/prisma.js";
const router = Router();
function recordsToCSV(records) {
    const headers = ["id", "locationName", "latitude", "longitude", "startDate", "endDate", "notes", "createdAt"];
    const rows = records.map((r) => headers
        .map((h) => {
        const val = r[h];
        const str = val instanceof Date ? val.toISOString() : String(val ?? "");
        return `"${str.replace(/"/g, '""')}"`;
    })
        .join(","));
    return [headers.join(","), ...rows].join("\n");
}
function recordsToXML(records) {
    const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const items = records
        .map((r) => `  <record>
    <id>${r.id}</id>
    <locationName>${escape(r.locationName)}</locationName>
    <latitude>${r.latitude}</latitude>
    <longitude>${r.longitude}</longitude>
    <startDate>${r.startDate.toISOString()}</startDate>
    <endDate>${r.endDate.toISOString()}</endDate>
    <notes>${escape(r.notes || "")}</notes>
    <createdAt>${r.createdAt.toISOString()}</createdAt>
  </record>`)
        .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<weatherRecords>\n${items}\n</weatherRecords>`;
}
function recordsToMarkdown(records) {
    const header = `# Weather Records Export\n\nGenerated: ${new Date().toISOString()}\n\n---\n\n`;
    const table = `| # | Location | Latitude | Longitude | Start Date | End Date | Notes |\n` +
        `|---|----------|----------|-----------|------------|----------|-------|\n` +
        records
            .map((r, i) => `| ${i + 1} | ${r.locationName} | ${r.latitude.toFixed(4)} | ${r.longitude.toFixed(4)} | ${r.startDate.toISOString().split("T")[0]} | ${r.endDate.toISOString().split("T")[0]} | ${r.notes || ""} |`)
            .join("\n");
    return header + table;
}
async function recordsToPDF(records) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        const chunks = [];
        doc.on("data", (chunk) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);
        doc.fontSize(20).font("Helvetica-Bold").text("Weather Records Export", { align: "center" });
        doc.fontSize(10).font("Helvetica").text(`Generated: ${new Date().toLocaleString()}`, { align: "center" });
        doc.moveDown(2);
        records.forEach((r, i) => {
            doc.fontSize(13).font("Helvetica-Bold").text(`${i + 1}. ${r.locationName}`);
            doc
                .fontSize(10)
                .font("Helvetica")
                .text(`Coordinates: ${r.latitude.toFixed(4)}, ${r.longitude.toFixed(4)}`)
                .text(`Date Range: ${r.startDate.toISOString().split("T")[0]} → ${r.endDate.toISOString().split("T")[0]}`)
                .text(`Notes: ${r.notes || "N/A"}`)
                .text(`Created: ${r.createdAt.toLocaleString()}`)
                .moveDown();
            if (i < records.length - 1) {
                doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown(0.5);
            }
        });
        doc.end();
    });
}
// GET /api/export?format=json|csv|xml|markdown|pdf
router.get("/", async (req, res, next) => {
    try {
        const format = req.query.format || "json";
        const allowed = ["json", "csv", "xml", "markdown", "pdf"];
        if (!allowed.includes(format)) {
            return res.status(400).json({ error: `Invalid format. Choose from: ${allowed.join(", ")}` });
        }
        const records = await prisma.weatherRecord.findMany({
            orderBy: { createdAt: "desc" },
        });
        const filename = `weather-records-${Date.now()}`;
        if (format === "json") {
            res.setHeader("Content-Disposition", `attachment; filename="${filename}.json"`);
            res.setHeader("Content-Type", "application/json");
            return res.json(records);
        }
        if (format === "csv") {
            res.setHeader("Content-Disposition", `attachment; filename="${filename}.csv"`);
            res.setHeader("Content-Type", "text/csv");
            return res.send(recordsToCSV(records));
        }
        if (format === "xml") {
            res.setHeader("Content-Disposition", `attachment; filename="${filename}.xml"`);
            res.setHeader("Content-Type", "application/xml");
            return res.send(recordsToXML(records));
        }
        if (format === "markdown") {
            res.setHeader("Content-Disposition", `attachment; filename="${filename}.md"`);
            res.setHeader("Content-Type", "text/markdown");
            return res.send(recordsToMarkdown(records));
        }
        if (format === "pdf") {
            const pdfBuffer = await recordsToPDF(records);
            res.setHeader("Content-Disposition", `attachment; filename="${filename}.pdf"`);
            res.setHeader("Content-Type", "application/pdf");
            return res.send(pdfBuffer);
        }
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=export.js.map