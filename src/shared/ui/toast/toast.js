const pendingKey = "nail-pending-toast"
let notifications = []
let nextId = 0
const listeners = new Set()

function emit() {
  listeners.forEach((listener) => listener())
}

function show(type, message) {
  notifications = [...notifications, { id: ++nextId, type, message }]
  emit()
}

export const toast = {
  success: (message) => show("success", message),
  error: (message) => show("error", message),
  dismiss: (id) => {
    notifications = notifications.filter((notification) => notification.id !== id)
    emit()
  },
}

export function subscribeToToasts(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getToasts() {
  return notifications
}

export function redirectWithToast(href, message) {
  window.sessionStorage.setItem(pendingKey, JSON.stringify({ message, createdAt: Date.now() }))
  window.location.assign(href)
}

export function restorePendingToast() {
  const pending = window.sessionStorage.getItem(pendingKey)
  if (!pending) return
  window.sessionStorage.removeItem(pendingKey)
  try {
    const notification = JSON.parse(pending)
    if (typeof notification.message !== "string" || !Number.isFinite(notification.createdAt)) {
      throw new Error("Notificação pendente inválida.")
    }
    if (Date.now() - notification.createdAt < 30000) toast.success(notification.message)
  } catch (error) {
    console.error("Não foi possível restaurar a notificação.", error)
  }
}
