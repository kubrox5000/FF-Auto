import 'server-only'
import { getActiveDb } from './connection'

export const db = new Proxy({} as ReturnType<typeof getActiveDb>, {
  get(_target, prop: string | symbol) {
    return (getActiveDb() as unknown as Record<string | symbol, unknown>)[prop]
  },
})
