import type { Particle } from '@/types'

export const TMDB_API_BASE = 'https://api.themoviedb.org/3'
export const TMDB_IMG_URL_BASE = 'https://image.tmdb.org/t/p/original'
export const DEFAULT_POTSER_COVER = 'https://picsum.photos/id/1035/200/300'

export const getMoviePoster = (path?: string | null) => {
  return path ? `${TMDB_IMG_URL_BASE}${path}` : DEFAULT_POTSER_COVER
}

const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#F72585']

export function confetti() {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  canvas.style.position = 'fixed'
  canvas.style.left = '0'
  canvas.style.top = '0'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.style.pointerEvents = 'none'
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  document.body.appendChild(canvas)

  const cx = canvas.width / 2
  const cy = canvas.height / 2

  let particles: Particle[] = []

  for (let i = 0; i < 150; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 3 + Math.random() * 5
    particles.push({
      x: cx,
      y: cy,
      w: 6 + Math.random() * 4,
      h: 8 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle,
      speed,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      alpha: 1,
    })
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    particles.forEach(p => {
      p.x += Math.cos(p.angle) * p.speed
      p.y += Math.sin(p.angle) * p.speed
      p.speed *= 0.98
      p.rotation += p.rotationSpeed
      p.alpha -= 0.01

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = p.color
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    })

    particles = particles.filter(p => p.alpha > 0)

    if (particles.length > 0) {
      requestAnimationFrame(animate)
    } else {
      document.body.removeChild(canvas)
    }
  }

  animate()
}
