import { Text } from 'react-native'
import * as z from 'zod'
import type { ProviderRateLimits } from '../accounts-snapshot'
import { formatCreditCount } from '../../../../src/shared/agent-usage/display/credit-count-format'
import { useMobileTranslation } from '../../i18n/use-mobile-translation'
import { spacing, type } from '../../theme/mobile-theme'
import { themedStyleSheet, useThemedStyles } from '../../theme/themed-styles'

const TokenBalanceSchema = z.object({
  unit: z.literal('credits'),
  quantity: z.literal('tokens'),
  balance: z.number().finite(),
  enabled: z.literal(true)
})

export function ProviderTokenBalanceRow({ limits }: { limits: ProviderRateLimits | null }) {
  const styles = useThemedStyles(stylesSheet)
  const t = useMobileTranslation()
  const parsed = TokenBalanceSchema.safeParse(limits?.extraUsage)
  if (!parsed.success) {
    return null
  }
  return (
    <Text style={styles.text}>
      {t('accounts.usage.tokensLeft', '{{value}} tokens left', {
        value: formatCreditCount(parsed.data.balance)
      })}
    </Text>
  )
}

const stylesSheet = themedStyleSheet((colors) => ({
  text: { ...type.meta, color: colors.textMuted, marginTop: spacing.xs }
}))
