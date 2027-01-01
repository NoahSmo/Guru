/** Fast enough to read as typing, far fewer messages than an agent's words. */
const STREAM_EVERY_MS = 50

/**
 * Spaces out the text agents are writing: each piece carries the whole text so far, and
 * comes several times per frame. The end of a text goes at once, before the message it became.
 */
export function batchStreams(send: (featureId: string, text: string) => void, ms = STREAM_EVERY_MS): (featureId: string, text: string) => void {
  const latest = new Map<string, string>()
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  return (featureId, text) => {
    if (!text) {
      clearTimeout(timers.get(featureId))
      timers.delete(featureId)
      latest.delete(featureId)
      send(featureId, '')
      return
    }
    latest.set(featureId, text)
    if (timers.has(featureId)) return
    timers.set(
      featureId,
      setTimeout(() => {
        timers.delete(featureId)
        send(featureId, latest.get(featureId)!)
        latest.delete(featureId)
      }, ms)
    )
  }
}
