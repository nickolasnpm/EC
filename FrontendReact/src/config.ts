// Settings that differ per environment. They are read from /config.json when the app starts.
let apiUrl = ''

function hasApiUrl(value: unknown): value is { apiUrl: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'apiUrl' in value &&
    typeof value.apiUrl === 'string' &&
    value.apiUrl !== ''
  )
}

export async function loadConfig(): Promise<void> {
  const response = await fetch('/config.json')
  if (!response.ok) {
    throw new Error(`config.json responded with ${response.status}`)
  }
  const config: unknown = await response.json()
  if (!hasApiUrl(config)) {
    throw new Error('config.json must contain "apiUrl"')
  }
  apiUrl = config.apiUrl
}

export function getApiUrl(): string {
  if (!apiUrl) {
    throw new Error('config.json has not been loaded yet')
  }
  return apiUrl
}
