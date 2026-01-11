import { prisma } from './prisma'

type LogLevel = 'error' | 'warn' | 'info'

interface LogContext {
  userId?: string
  endpoint?: string
  userAgent?: string
  ipAddress?: string
  [key: string]: any
}

export async function logError(
  level: LogLevel,
  message: string,
  error?: Error | unknown,
  context?: LogContext
) {
  try {
    const stack = error instanceof Error ? error.stack : undefined
    const errorMessage = error instanceof Error ? error.message : String(error)

    // Always log to console
    console.error(`[${level.toUpperCase()}] ${message}`, error || '')

    // Log to database (async, don't block)
    prisma.errorLog
      .create({
        data: {
          level,
          message: `${message}${errorMessage ? `: ${errorMessage}` : ''}`,
          stack: stack || null,
          context: context ? JSON.stringify(context) : null,
          userId: context?.userId || null,
          endpoint: context?.endpoint || null,
          userAgent: context?.userAgent || null,
          ipAddress: context?.ipAddress || null,
        },
      })
      .catch((dbError) => {
        // If database logging fails, just log to console
        console.error('Failed to log error to database:', dbError)
      })
  } catch (logError) {
    // Fallback: just console log
    console.error('Logger error:', logError)
    console.error(`[${level.toUpperCase()}] ${message}`, error || '')
  }
}

// Helper functions
export const logger = {
  error: (message: string, error?: Error | unknown, context?: LogContext) =>
    logError('error', message, error, context),
  warn: (message: string, error?: Error | unknown, context?: LogContext) =>
    logError('warn', message, error, context),
  info: (message: string, context?: LogContext) =>
    logError('info', message, undefined, context),
}

