export function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-auto border-t border-[#d4af37]/40 bg-gradient-to-r from-[#3d0606] via-[#5e0b0b] to-[#3d0606] text-amber-100/80">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium">
            © {year} Nagaland State Lottery. All rights reserved.
          </p>
          <p className="text-[11px] text-amber-200/60">
            Play Responsibly · For 18+ only · Government of Nagaland
          </p>
        </div>
      </div>
    </footer>
  )
}
