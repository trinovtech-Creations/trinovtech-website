import { useSyncExternalStore } from 'react'

// Which service area is open on the Services slide (a key such as 'iot'), or
// null. Shared by the road map's pins (which set it) and the background grid
// (which flips that area's blocks).
let area = null
const subs = new Set()

export function setServiceArea(next) {
  if (next === area) return
  area = next
  subs.forEach((f) => f())
}

const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
const read = () => area

export function useServiceArea() {
  return useSyncExternalStore(subscribe, read, read)
}
