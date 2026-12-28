import { z } from 'zod'
import { lazyZodSchema } from '../../../../shared/schema/lazy-zod-schema'
import type { ProviderRateLimits } from '../../../../shared/agent-usage/rate-limits/rate-limit-types'

const MONTHLY_WINDOW_MINUTES = 43_200

const TokenQuotaResponseSchema = lazyZodSchema(() =>
  z.object({
    isValid: z.boolean(),
    lines: z
      .array(
        z.object({
          unit: z.string().max(16),
          used: z.number().nonnegative(),
          total: z.number().positive()
        })
      )
      .max(16)
  })
)

// Why opt-in and https only: the API key is sent to whatever host this names.
export function readDeepSeekUsageUrl(): string | null {
  const value = process.env.ORCA_DEEPSEEK_USAGE_URL?.trim()
  if (!value) {
    return null
  }
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export function parseDeepSeekTokenQuota(
  payload: unknown
): Pick<ProviderRateLimits, 'monthly' | 'extraUsage'> | null {
  const parsed = TokenQuotaResponseSchema.safeParse(payload)
  if (!parsed.success || !parsed.data.isValid) {
    return null
  }
  const line = parsed.data.lines.find((entry) => entry.unit === 'token')
  if (!line) {
    return null
  }
  const remaining = Math.max(0, line.total - line.used)
  return {
    monthly: {
      usedPercent: Math.min(100, (line.used / line.total) * 100),
      windowMinutes: MONTHLY_WINDOW_MINUTES,
      resetsAt: null,
      resetDescription: null
    },
    extraUsage: {
      unit: 'credits',
      quantity: 'tokens',
      balance: remaining,
      unlimited: false,
      enabled: true,
      disabledReason: null,
      resetsAt: null
    }
  }
}
