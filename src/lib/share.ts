export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed'

/** Native share sheet when there is one, otherwise copy the message to the clipboard. */
export async function shareOrCopy({ title, text, url }: { title: string; text: string; url: string }): Promise<ShareOutcome> {
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url })
      return 'shared'
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'cancelled'
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    return 'copied'
  } catch {
    window.prompt('Copy this link', url)
    return 'failed'
  }
}
