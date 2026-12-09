export const fetchText = async (url: string): Promise<string> => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to load "${url}": ${response.status} ${response.statusText}`)
  }
  return response.text()
}
