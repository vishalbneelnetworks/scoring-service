import { env } from "./env.js";

const EXCHANGE_TYPES = {
  DIRECT: "direct",
  FANOUT: "fanout",
  TOPIC: "topic",
  HEADERS: "headers",
};

if (!env.RABBITMQ_URL) {
  throw new Error("RABBITMQ_URL is required in .env file");
}

const rabbitMQConfig = {
  url: env.RABBITMQ_URL,

  connectionOptions: {
    heartbeat: 60,
    timeout: 30000,
  },

  // Use the SAME exchange names as task agent service
  exchanges: {
    matching: {
      name: "matching.exchange", // ← Match task agent service
      type: EXCHANGE_TYPES.DIRECT,
      options: {
        durable: true,
        autoDelete: false,
      },
    },
  },

  queues: {
    // Listen to requests from Task Agent Service
    matchingRequest: {
      name: "matching.request", // ← Match task agent service
      options: {
        durable: true,
        messageTtl: 86400000,
        deadLetterExchange: "agent.dlx",
      },
      bindings: [
        {
          exchange: "matching.exchange",
          routingKey: "matching.request",
        },
      ],
    },
    // Send responses back to Task Agent Service
    matchingResponse: {
      name: "matching.response", // ← Match task agent service
      options: {
        durable: true,
        messageTtl: 86400000,
        deadLetterExchange: "agent.dlx",
      },
      bindings: [
        {
          exchange: "matching.exchange",
          routingKey: "matching.response",
        },
      ],
    },
  },

  channels: {
    consumer: {
      name: "matching.consumer.channel",
      options: {
        durable: true,
      },
    },
    publisher: {
      name: "matching.publisher.channel",
      options: {
        durable: true,
      },
    },
  },

  consumerOptions: {
    prefetch: 1,
    noAck: false,
  },

  deadLetterExchange: {
    name: "agent.dlx",
    type: EXCHANGE_TYPES.DIRECT,
    queue: "agent.dlq",
    routingKey: "agent.failed",
    queueOptions: {
      durable: true,
      messageTtl: 604800000,
    },
  },

  retryMechanism: {
    maxRetries: 3,
    initialInterval: 1000,
    multiplier: 2,
  },
};

export default rabbitMQConfig;
