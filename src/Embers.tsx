import { useEffect, useRef } from 'react'

type Spark = {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  life: number
  hue: number
}

export function Embers() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let sparks: Spark[] = []
    let running = true

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = () => {
      sparks.push({
        x: window.innerWidth * (0.35 + Math.random() * 0.3),
        y: window.innerHeight * (0.18 + Math.random() * 0.2),
        r: 0.6 + Math.random() * 1.6,
        vy: -0.25 - Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.35,
        life: 1,
        hue: Math.random() > 0.75 ? 174 : 32,
      })
      if (sparks.length > 42) sparks.shift()
    }

    const tick = () => {
      if (!running) return
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (frame % 8 === 0) spawn()
      sparks = sparks.filter((spark) => spark.life > 0)
      for (const spark of sparks) {
        spark.x += spark.vx
        spark.y += spark.vy
        spark.life -= 0.006
        ctx.beginPath()
        ctx.fillStyle =
          spark.hue === 174
            ? `rgba(45, 212, 191, ${spark.life * 0.45})`
            : `rgba(245, 158, 11, ${spark.life * 0.7})`
        ctx.arc(spark.x, spark.y, spark.r, 0, Math.PI * 2)
        ctx.fill()
      }
      frame += 1
      requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)
    const raf = requestAnimationFrame(tick)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="embers" aria-hidden="true" />
}
