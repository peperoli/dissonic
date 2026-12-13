import { getTranslations } from 'next-intl/server'
import { SignupPage } from '../../components/signup/SignupPage'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata() {
  const t = await getTranslations('SignupPage')

  return {
    title:`${t('createAccount')} • Dissonic`,
  }
}

export default function Page() {
  return <SignupPage />
}
