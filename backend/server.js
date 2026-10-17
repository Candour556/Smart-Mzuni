import "dotenv/config";

import app from "./src/app.js";
import { logInfo } from "./src/utils/logger.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    logInfo(`Server started`, {
        port: PORT,
        environment: process.env.NODE_ENV || "development",
        timestamp: new Date().toISOString()
    });
    console.log(`🚀🔥 Server running at http://localhost:${PORT}`);
});