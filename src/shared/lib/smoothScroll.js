let activeAnimationFrame = null
let removeInterruptListeners = null

function easeInOutCubic(progress) {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2
}

export function stopSmoothScroll() {
  if (activeAnimationFrame !== null) {
    window.cancelAnimationFrame(activeAnimationFrame)
    activeAnimationFrame = null
  }

  if (removeInterruptListeners) {
    removeInterruptListeners()
    removeInterruptListeners = null
  }
}

export function getInPageHashTarget(href) {
  if (typeof href !== "string") return null

  if (href.startsWith("#") && href.length > 1) {
    return href.slice(1)
  }

  if (href.startsWith("/#") && href.length > 2 && window.location.pathname === "/") {
    return href.slice(2)
  }

  return null
}

export function scrollToElementSmoothly(targetElement, { duration = 650 } = {}) {
  if (!targetElement) return

  stopSmoothScroll()

  const scrollMarginTop = Number.parseFloat(window.getComputedStyle(targetElement).scrollMarginTop) || 0
  const maxScrollTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const startY = window.scrollY
  const targetY = Math.max(
    0,
    Math.min(targetElement.getBoundingClientRect().top + startY - scrollMarginTop, maxScrollTop),
  )
  const distance = targetY - startY

  if (Math.abs(distance) < 1) {
    return
  }

  const computedDuration = Math.min(
    800,
    Math.max(420, Math.round(duration * Math.min(1.25, Math.abs(distance) / 900 + 0.55))),
  )
  const startTime = performance.now()

  const handleUserInterrupt = (event) => {
    if (event.type === "keydown") {
      const scrollKeys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]
      if (!scrollKeys.includes(event.key)) return
    }
    stopSmoothScroll()
  }

  window.addEventListener("wheel", handleUserInterrupt, { passive: true })
  window.addEventListener("touchstart", handleUserInterrupt, { passive: true })
  window.addEventListener("keydown", handleUserInterrupt)

  removeInterruptListeners = () => {
    window.removeEventListener("wheel", handleUserInterrupt)
    window.removeEventListener("touchstart", handleUserInterrupt)
    window.removeEventListener("keydown", handleUserInterrupt)
  }

  const step = (now) => {
    const elapsed = now - startTime
    const progress = Math.min(1, elapsed / computedDuration)
    const nextY = startY + distance * easeInOutCubic(progress)

    window.scrollTo({ top: nextY, behavior: "instant" })

    if (progress < 1) {
      activeAnimationFrame = window.requestAnimationFrame(step)
    } else {
      stopSmoothScroll()
    }
  }

  activeAnimationFrame = window.requestAnimationFrame(step)
}

export function scrollToHashTarget(href) {
  const targetId = getInPageHashTarget(href)
  if (!targetId) return false

  const targetElement = document.getElementById(targetId)
  if (!targetElement) return false

  scrollToElementSmoothly(targetElement)

  if (window.location.hash !== `#${targetId}`) {
    window.history.pushState(null, "", `#${targetId}`)
  }

  return true
}
