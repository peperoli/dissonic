'use client'

import { useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import clsx from 'clsx'

export function BandsAndCoNav({ className }: { className?: string }) {
  const t = useTranslations('BandsAndCoNav')

  return (
    <nav className={clsx('flex bg-slate-850 md:mb-4 md:w-fit', className)}>
      <NavItem link="/bands" name={t('bands')} />
      <NavItem link="/locations" name={t('locations')} />
    </nav>
  )
}

function NavItem({ link, name, onClick }: { link: string; name: string; onClick?: () => void }) {
  const pathname = usePathname()
  const isCurrent = pathname === link
  return (
    <Link
      href={link}
      onClick={onClick}
      className={clsx(
        'relative flex-1 rounded-lg p-3 text-center font-bold md:flex-auto md:py-2',
        isCurrent ? 'text-venom' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      )}
    >
      {name}
      {isCurrent && (
        <span className="absolute bottom-0 left-0 right-0 block h-1 rounded-t bg-venom" />
      )}
    </Link>
  )
}
