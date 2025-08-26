import { safeLogger } from "../config/logger.js";

class Handler {
  constructor(publisher) {
    this.publisher = publisher;
  }

  async handle(message, properties) {
    try {
      await this.publisher.publish(message, properties);

      safeLogger.info(`Handler completed the Job:`);
    } catch (error) {
      safeLogger.error(`Handler failed for the Job:`, error);
      throw error;
    }
  }

  async processMatching(message) {
    try {
      const scoreResult = await getFormScore(message);

      return {
        ...scoreResult,
        processedAt: new Date().toISOString(),
        status: "completed",
      };
    } catch (error) {
      safeLogger.error(`Scoring failed for formId:`, message, error);
      throw error;
    }
  }
}

export default Handler;
