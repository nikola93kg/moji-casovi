import { getCurrentUser } from '@/lib/actions/auth'
import TopbarClient from './TopbarClient'

export default async function Topbar() {
  const user = await getCurrentUser()

  return (
    <TopbarClient
      userName={user?.name}
      userEmail={user?.email || undefined}
      userAvatar={user?.avatarUrl || null}
    />
  )
}

