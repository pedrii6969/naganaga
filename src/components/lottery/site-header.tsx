'use client'

import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'

interface SiteHeaderProps {
  onAdminClick: () => void
  adminLoggedIn: boolean
  onExitAdmin?: () => void
}

export function SiteHeader({
  onAdminClick,
  adminLoggedIn,
  onExitAdmin,
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#d4af37]/40 bg-gradient-to-r from-[#5e0b0b] via-[#7a1212] to-[#5e0b0b] text-amber-50 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#d4af37] bg-amber-50 sm:h-12 sm:w-12">
          <Image
            src="/lottery-emblem.png"
            alt="Nagaland State Lottery emblem"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-black uppercase leading-tight tracking-wide text-amber-300 sm:text-xl">
            Nagaland State Lottery
          </h1>
          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-amber-100/70 sm:text-xs">
            Government of Nagaland · Legal &amp; Regulated Draws
          </p>
        </div>
        {adminLoggedIn ? (
          <button
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/50 bg-amber-300/10 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/20"
          >
            Exit Admin
          </button>
        ) : (
          <button
            onClick={onAdminClick}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/50 bg-amber-300/10 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/20"
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        )}
      </div>
    </header>
  )
}
