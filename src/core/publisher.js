import rabbitMQConnection from "./connection.js";
import { safeLogger } from "../config/logger.js";
import rabbitMQConfig from "../config/rabbitMQ.js";

class Publisher {
  constructor() {
    this.connection = rabbitMQConnection;
  }

  async publish(result, properties) {
    try {
      await this.publishToQueue(result, properties);

      safeLogger.info(`Result published for the Job:`);
    } catch (error) {
      safeLogger.error(`Failed to publish result for the Job:`, error);
      throw error;
    }
  }

  async publishToQueue(result, properties) {
    const { publisher: publisherChannel } = rabbitMQConfig.channels;
    await this.connection.publish(
      publisherChannel.name,
      "",
      properties.replyTo,
      result,
      {
        correlationId: properties.correlationId,
      }
    );
  }
}

export default Publisher;
