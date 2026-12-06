import { useEffect, useState } from 'react'

const getInitialState = (query: string, defaultState?: boolean) => {
  // Prevent a React hydration mismatch when a default value is provided by not defaulting to window.matchMedia(query).matches.
  if (defaultState !== undefined) {
    return defaultState
  }

  if (typeof window !== 'undefined') {
    return window.matchMedia(query).matches
  }

  return false
}

/** https://github.com/streamich/react-use/blob/master/src/useMedia.ts */
export const useMedia = (query: string, defaultState?: boolean) => {
  const [state, setState] = useState(getInitialState(query, defaultState))

  useEffect(() => {
    let mounted = true
    const mql = window.matchMedia(query)

    const onChange = () => {
      if (!mounted) {
        return
      }

      setState(Boolean(mql.matches))
    }

    mql.addEventListener('change', onChange)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(mql.matches)

    return () => {
      mounted = false
      mql.removeEventListener('change', onChange)
    }
  }, [query])

  return state
}
