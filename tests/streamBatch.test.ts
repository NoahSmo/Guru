import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { batchStreams } from '../src/main/streamBatch'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

it('sends the latest text of each agent once per interval', () => {
  const send = vi.fn()
  const stream = batchStreams(send, 50)
  stream('a', 'H')
  stream('a', 'Hel')
  stream('b', 'Yo')
  stream('a', 'Hello')
  expect(send).not.toHaveBeenCalled()
  vi.advanceTimersByTime(50)
  expect(send.mock.calls).toEqual([['a', 'Hello'], ['b', 'Yo']])
})

it('ends a text at once, and never brings it back', () => {
  const send = vi.fn()
  const stream = batchStreams(send, 50)
  stream('a', 'Hello')
  stream('a', '')
  expect(send.mock.calls).toEqual([['a', '']])
  vi.advanceTimersByTime(100)
  expect(send).toHaveBeenCalledTimes(1)
})
