import app from "./app.js";
import { env } from "./config/env.js";
import { safeLogger } from "./config/logger.js";
import Consumer from "./core/consumer.js";
import Handler from "./core/handler.js";
import Publisher from "./core/publisher.js";

async function startService() {
  try {
    const publisher = new Publisher();
    const handler = new Handler(publisher);
    const consumer = new Consumer(handler);

    await consumer.start();

    const server = app.listen(env.PORT, () => {
      safeLogger.info(`⚙️ Server is running on port ${env.PORT}`);
    });

    const gracefulShutdown = async () => {
      safeLogger.info("🔻 Graceful shutdown initiated");

      await consumer.stop();

      server.close(() => {
        safeLogger.info("🧹 Express server closed");
        process.exit(0);
      });
    };

    process.on("SIGINT", gracefulShutdown);
    process.on("SIGTERM", gracefulShutdown);
  } catch (err) {
    safeLogger.error("❌ Startup failed", {
      message: err.message,
      stack: err.stack,
    });
    process.exit(1);
  }
}

startService();
