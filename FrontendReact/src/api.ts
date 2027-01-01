import { getApiUrl } from './config'

export async function getHealth(): Promise<{ status: string }> {
  const response = await fetch(`${getApiUrl()}/health`)
  if (!response.ok) {
    throw new Error(`API responded with ${response.status}`)
  }
  return response.json()
}
