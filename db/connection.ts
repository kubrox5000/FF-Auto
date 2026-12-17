import 'server-only'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'

function getDbUrl(): string {
  const url = process.env.DATABASE_URL || ''
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set — أضف المتغير في Netlify → Environment variables ثم أعد نشر الموقع (Redeploy)'
    )
  }
  return url
}

function buildClient(): postgres.Sql {
  const url = getDbUrl()
  // Enable SSL for known external cloud providers
  const isExternalCloud = /neon\.tech|supabase|amazonaws|render\.com|railway\.app/i.test(url)
  return postgres(url, {
    prepare: false,
    max: 1,            // serverless-safe: one connection per invocation
    idle_timeout: 20,
    connect_timeout: 15,
    ssl: isExternalCloud ? 'require' : false,
  })
}

// Per-request client — no globalThis caching (serverless / Netlify Functions are ephemeral)
export function getRawClient(): postgres.Sql {
  return buildClient()
}

export function getActiveDb() {
  return drizzle(buildClient())
}

export function getActiveDbUrl(): string {
  const url = process.env.DATABASE_URL || ''
  return url.replace(/\/\/([^:]+):([^@]+)@/, '//$1:••••••••@')
}
