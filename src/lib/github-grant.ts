export async function revokeGithubGrant(accessToken: unknown, fetchImpl: typeof fetch = fetch) {
  const id = process.env.GITHUB_CLIENT_ID;
  const secret = process.env.GITHUB_CLIENT_SECRET;
  if (typeof accessToken !== 'string' || !id || !secret) return false;
  try {
    const response = await fetchImpl(`https://api.github.com/applications/${id}/grant`, {
      method: 'DELETE',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ access_token: accessToken }),
    });
    return response.status === 204 || response.status === 404;
  } catch {
    return false;
  }
}
