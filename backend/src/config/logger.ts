import pino from 'pino';

const logger = pino(
  {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
  pino.transport({
    target: 'pino-pretty',
    options: {
      colorize: true,
    },
  })
);

export default logger;
