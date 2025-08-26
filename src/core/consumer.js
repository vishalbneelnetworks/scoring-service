import rabbitMQConnection from "./connection.js";
import { safeLogger } from "../config/logger.js";
import rabbitMQConfig from "../config/rabbitMQ.js";

class Consumer {
  constructor(handler) {
    this.handler = handler;
    this.connection = rabbitMQConnection;
    this.consumerTag = null;
  }

  async start() {
    try {
      await this.connection.init();
      await this.startConsuming();
      safeLogger.info("Consumer started");
    } catch (error) {
      safeLogger.error("Failed to start consumer:", error);
      throw error;
    }
  }

  async startConsuming() {
    const { consumer: consumerChannel } = rabbitMQConfig.channels;
    const { matchingRequest } = rabbitMQConfig.queues;

    this.consumerTag = await this.connection.consume(
      consumerChannel.name,
      matchingRequest.name,
      this.processMessage.bind(this)
    );
  }

  async processMessage(message, msg) {
    console.log("message reached here", message);
    try {
      await this.handler.handle(message, msg.properties);

      safeLogger.info(`Message processed successfully`);
    } catch (error) {
      safeLogger.error(`Message processing failed:`, error);
    }
  }

  parseMessage(message) {
    try {
      const content = message.content.toString();
      const data = JSON.parse(content);

      console.log("data", data);

      //   if (!data.formId) {
      //     throw new Error("Missing formId in message");
      //   }

      return data;
    } catch (error) {
      throw new Error(`Invalid message format: ${error.message}`);
    }
  }

  async stop() {
    try {
      if (this.consumerTag) {
        await this.connection.cancelConsumer(
          rabbitMQConfig.channels.consumerChannel.name,
          this.consumerTag
        );
      }
      safeLogger.info("Consumer stopped successfully");
    } catch (error) {
      safeLogger.error("Error stopping consumer:", error);
    }
  }
}

export default Consumer;
