import supabase from '@/utils/supabase/client'
import { redirect } from 'next/navigation'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateStaticParams() {
  const { data: profiles, error } = await supabase.from('profiles').select('username')

  if (error) {
    throw error
  }

  return profiles?.map(profile => ({ username: profile.username }))
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params

  redirect(`/users/${username}/stats`)
}
