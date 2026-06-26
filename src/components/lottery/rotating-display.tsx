'use client'

import { useEffect, useMemo } from 'react'
import { motion, useAnimationControls } from 'framer-motion'

const DIGITS = '0123456789'
const ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const ITEM_H = 56 // px per reel character
const REPEAT = 10 // how many full alphabets stack into the reel strip

interface ReelProps {
  target: string
  spinKey: string | number
  delay: number
  variant: 'digit' | 'alpha'
}

function Reel({ target, spinKey, delay, variant }: ReelProps) {
  const controls = useAnimationControls()
  const charset = variant === 'digit' ? DIGITS : ALPHA
  const strip = useMemo(() => charset.repeat(REPEAT), [charset])

  const targetUpper = (target || '0').toUpperCase()
  const targetIndex = charset.indexOf(targetUpper)
  const safeIndex = targetIndex < 0 ? 0 : targetIndex

  // Resting position: land on the target character within the LAST repetition
  // of the strip so there's plenty of reel above to scroll through.
  const finalY = -((safeIndex + (REPEAT - 1) * charset.length) * ITEM_H)

  useEffect(() => {
    // Spin: start near the top of the strip (translateY ~ 0) and animate down
    // to the resting position with a decelerating ease.
    let cancelled = false
    const run = async () => {
      await controls.start({ y: 0, transition: { duration: 0 } })
      await new Promise((r) => setTimeout(r, delay))
      if (cancelled) return
      await controls.start({
        y: finalY,
        transition: { duration: 2.6, ease: [0.12, 0.67, 0.13, 1.0] },
      })
    }
    run()
    return () => {
      cancelled = true
    }
  }, [spinKey, delay, finalY, controls])

  return (
    <div
      className="relative overflow-hidden rounded-md bg-gradient-to-b from-amber-50 to-amber-100 shadow-[inset_0_4px_8px_rgba(0,0,0,0.25),inset_0_-4px_8px_rgba(0,0,0,0.25)]"
      style={{ height: ITEM_H, width: ITEM_H * 0.72 }}
    >
      <motion.div
        animate={controls}
        className="flex flex-col items-center font-bold tabular-nums"
        style={{ willChange: 'transform' }}
      >
        {strip.split('').map((ch, i) => (
          <div
            key={i}
            className="flex items-center justify-center text-[#7a1212]"
            style={{ height: ITEM_H, fontSize: 34, lineHeight: `${ITEM_H}px` }}
          >
            {ch}
          </div>
        ))}
      </motion.div>
      <div className="pointer-events-none absolute inset-0 rounded-md shadow-[inset_0_0_12px_rgba(212,175,55,0.35)]" />
    </div>
  )
}

interface RotatingDisplayProps {
  series: string
  number: string
  drawName: string
  drawTime: string
  drawDate: string
  prize: string
  status: string
  /** Changing this value forces the reels to re-spin even if the number is unchanged. */
  spinNonce?: number
}

export function RotatingDisplay({
  series,
  number,
  drawName,
  drawTime,
  drawDate,
  prize,
  status,
  spinNonce = 0,
}: RotatingDisplayProps) {
  const seriesChars = (series || '').split('')
  const numberChars = (number || '').split('')

  // spinKey changes whenever the result changes OR when the parent bumps
  // spinNonce (the "Spin Again" button), so the reels re-spin.
  const spinKey = `${series}-${number}-${drawName}-${spinNonce}`

  const bulbCount = 16
  const bulbs = Array.from({ length: bulbCount })

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border-4 border-[#d4af37] bg-gradient-to-br from-[#5e0b0b] via-[#7a1212] to-[#3d0606] p-4 shadow-2xl sm:p-6">
      {/* marquee bulbs */}
      <div className="pointer-events-none absolute inset-0">
        {bulbs.map((_, i) => {
          const top = i < bulbCount / 2
          const idx = top ? i : i - bulbCount / 2
          const pct = (idx / (bulbCount / 2 - 1)) * 100
          return (
            <span
              key={i}
              className="absolute h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_8px_2px_rgba(252,211,77,0.8)]"
              style={
                top
                  ? { top: 6, left: `${pct}%` }
                  : { bottom: 6, left: `${pct}%` }
              }
            />
          )
        })}
      </div>

      <div className="relative text-center">
        <div className="mb-1 flex items-center justify-center gap-2">
          <span className="inline-block rounded-full bg-[#d4af37] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#5e0b0b] sm:text-xs">
            Nagaland State Lottery
          </span>
          {status && (
            <span className="inline-block rounded-full bg-emerald-500/90 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:text-xs">
              {status}
            </span>
          )}
        </div>
        <h2 className="text-2xl font-black uppercase tracking-wide text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] sm:text-4xl">
          {drawName}
        </h2>
        <div className="mt-0.5 text-xs font-semibold text-amber-100/80 sm:text-sm">
          Draw Time: {drawTime} &nbsp;|&nbsp; Date:{' '}
          {drawDate || new Date().toISOString().slice(0, 10)}
        </div>
        <div className="mb-3 text-[11px] font-medium text-amber-200/70 sm:text-xs">
          1st Prize: {prize}
        </div>

        {/* rotating reels */}
        <div className="mx-auto flex max-w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#d4af37]/60 bg-black/30 p-3 sm:gap-2 sm:p-4">
          {seriesChars.map((ch, i) => (
            <Reel
              key={`s-${i}`}
              target={ch}
              spinKey={spinKey}
              delay={i * 120}
              variant="alpha"
            />
          ))}
          <div
            className="mx-0.5 text-3xl font-black text-amber-300 sm:text-4xl"
            style={{ lineHeight: `${ITEM_H}px` }}
          >
            -
          </div>
          {numberChars.map((ch, i) => (
            <Reel
              key={`n-${i}`}
              target={ch}
              spinKey={spinKey}
              delay={(seriesChars.length + 1 + i) * 120}
              variant="digit"
            />
          ))}
        </div>

        <div className="mt-3 text-[10px] uppercase tracking-[0.3em] text-amber-200/60 sm:text-xs">
          Result Number
        </div>
      </div>
    </div>
  )
}
