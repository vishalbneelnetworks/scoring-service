import { env } from "./env.js";

const EXCHANGE_TYPES = {
  DIRECT: "direct",
  FANOUT: "fanout",
  TOPIC: "topic",
  HEADERS: "headers",
};

// Validate environment variables
if (!env.RABBITMQ_URL) {
  throw new Error("RABBITMQ_URL is required in .env file");
}

// Configuration object with default values
const rabbitMQConfig = {
  // Connection URL
  url: env.RABBITMQ_URL,

  // Connection options
  connectionOptions: {
    heartbeat: 60, // Heartbeat interval in seconds
    timeout: 30000, // Connection timeout in milliseconds
  },

  // Exchange configurations
  exchanges: {
    matchingServiceExchange: {
      name: "matching_service_exchange",
      type: EXCHANGE_TYPES.DIRECT,
      options: {
        durable: true,
        autoDelete: false,
      },
    },
  },

  // Queue configurations
  queues: {
    matchingServiceQueue: {
      name: "matching_service_queue",
      options: {
        durable: true,
        deadLetterExchange: "matching_service_dlx",
        messageTtl: 86400000, // 24 hours
      },
      bindings: [
        {
          exchange: "matching_service_exchange",
          routingKey: "user.matched",
        },
      ],
    },
  },

  channels: {
    consumerChannel: {
      name: "matching_service_consumer_channel",
      options: {
        durable: true,
      },
    },
    publisherChannel: {
      name: "matching_service_publisher_channel",
      options: {
        durable: true,
      },
    },
  },

  // Consumer options
  consumerOptions: {
    prefetch: 10, // Number of messages to prefetch
    noAck: false, // Manual acknowledgments
  },

  // Dead letter exchange for matching service
  matchingServiceDeadLetterExchange: {
    name: "matching_service_dlx",
    type: EXCHANGE_TYPES.DIRECT,
    queue: "matching_service_dlq",
    routingKey: "failed.matching.service",
    queueOptions: {
      durable: true,
      messageTtl: 604800000, // 7 days for DLQ
    },
  },

  // Retry mechanism configuration
  retryMechanism: {
    maxRetries: 3,
    initialInterval: 1000, // 1 second
    multiplier: 2, // Exponential backoff
  },
};

export default rabbitMQConfig;
