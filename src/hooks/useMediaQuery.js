import { useEffect, useState } from 'react'

// True while the CSS media query matches; updates when the window is resized or rotated.
// Starts false so the server-rendered HTML and the first client render match.
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}
