import { useSyncExternalStore } from 'react'

/**
 * The text each agent is writing. It changes many times a second, so it stays out of the
 * app's state: only what shows an agent's text renders again when it grows.
 */
const texts = new Map<string, string>()
const listeners = new Set<() => void>()

export function setStream(featureId: string, text: string): void {
  if (text === (texts.get(featureId) ?? '')) return
  if (text) texts.set(featureId, text)
  else texts.delete(featureId)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** What the agent is writing; nothing for no agent. */
export function useStream(featureId: string | null): string {
  return useSyncExternalStore(subscribe, () => (featureId === null ? '' : (texts.get(featureId) ?? '')))
}

/** Whether the agent is writing, for what does not show the text itself. */
export function useStreaming(featureId: string): boolean {
  return useSyncExternalStore(subscribe, () => texts.has(featureId))
}
