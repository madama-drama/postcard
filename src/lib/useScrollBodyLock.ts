import { useEffect } from "react"

interface UseScrollLockOptions {
  enabled?: boolean
}

/** Блокирует скролл body (например для модалок) */
export function useBodyScrollLock({ enabled }: UseScrollLockOptions) {
 useEffect(() => {
    if (!enabled) {
      return undefined
    }

    // Сохраняем прошлые стили
    const originalOverflow = document.body.style.overflow as string | undefined

    // Блокируем скролл
    document.body.style.overflow = 'hidden'

    return () => {
      // Восстанавливаем скролл
      document.body.style.overflow = originalOverflow ?? 'auto'
    }
  }, [enabled])
}