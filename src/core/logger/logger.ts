import winston from 'winston';
import path from 'path';

const isProduction = process.env.NODE_ENV === 'production';
const logLevel = process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug');

const maskSensitiveData = winston.format((info) => {
  const sensitiveFields = ['password', 'token', 'authorization', 'secret', 'apiKey', 'jwt'];

  const mask = (obj: Record<string, unknown>): Record<string, unknown> => {
    if (typeof obj !== 'object' || obj === null) return obj;

    const masked = { ...obj };
    for (const key in masked) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        masked[key] = '***MASKED***';
      } else if (typeof masked[key] === 'object' && masked[key] !== null) {
        masked[key] = mask(masked[key] as Record<string, unknown>);
      }
    }
    return masked;
  };

  return mask(info as Record<string, unknown>);
});

const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: !isProduction }),
    maskSensitiveData(),
    winston.format.json()
  ),
  defaultMeta: { service: 'notebook-api' },
  transports: [
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5242880,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

if (!isProduction) {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

export { logger };
