import rabbitMQConnection from "./connection.js";
import safeLogger from "../config/logger.js";
import rabbitMQConfig from "../config/rabbitMQ.js";

//broker class

class Broker {
  constructor() {
    this.connection = rabbitMQConnection;
    this.subscriptions = new Map();
    this.isConnected = false;
  }

  async connect() {
    try {
      await this.connection.init();
      this.isConnected = true;
      safeLogger.info("Broker connected to RabbitMQ");
    } catch (error) {
      safeLogger.error("Failed to connect to RabbitMQ:", error);
    }
  }

  async startConsumer() {
    const { consumerChannel } = rabbitMQConfig.channels;
    const { matchingServiceQueue } = rabbitMQConfig.queues;
    await this.consumeToQueue(
      consumerChannel.name,
      matchingServiceQueue.name,
      this.handleMatchingRequest
    );
  }

  async consumeToQueue(channelName, queueName, handler) {
    try {
      const channel = await this.connection.createChannel(channelName);
      await channel.assertQueue(queueName, { durable: true });
      await channel.consume(queueName, handler, { noAck: false });
    } catch (error) {
      safeLogger.error("Failed to consume from queue:", error);
    }
  }

  async publishToQueue(message) {
    try {
      const { publisherChannel } = rabbitMQConfig.channels;
      const { matchingServiceExchange } = rabbitMQConfig.exchanges;
      const { bindings } = rabbitMQConfig.queues.matchingServiceQueue;

      const routingKey = bindings[0].routingKey;

      const channel = await this.connection.createChannel(
        publisherChannel.name
      );
      await channel.assertExchange(
        matchingServiceExchange.name,
        matchingServiceExchange.type,
        {
          durable: true,
        }
      );

      await channel.publish(
        matchingServiceExchange.name,
        routingKey,
        Buffer.from(JSON.stringify(message))
      );
    } catch (error) {
      safeLogger.error("Failed to publish to queue:", error);
    }
  }

  async handleMatchingRequest(message) {
    safeLogger.info("Received matching request:", message);
  }
}

const broker = new Broker();
export default broker;
