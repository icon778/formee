export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || 'icon778';
  const repo = process.env.GITHUB_REPO || 'formee';
  const branch = process.env.GITHUB_BRANCH || 'main';
  const filePath = 'wishes-2027.json';

  if (!token) {
    return res.status(500).json({ error: 'Missing GITHUB_TOKEN' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const wishes = Array.isArray(body.wishes)
      ? body.wishes.map(w => String(w || '').trim()).filter(Boolean).slice(0, 10)
      : [];

    if (wishes.length === 0) {
      return res.status(400).json({ error: 'No wishes provided' });
    }

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'her-world-wishes'
    };

    // 1) Read existing wishes-2027.json (if any)
    let list = [];
    let sha = undefined;
    const getRes = await fetch(`${apiUrl}?ref=${branch}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
      const decoded = Buffer.from(existing.content || '', 'base64').toString('utf8');
      try {
        const parsed = JSON.parse(decoded);
        if (Array.isArray(parsed)) list = parsed;
      } catch {}
    }

    // 2) Append new 2027 wish batch
    list.push({
      year: 2027,
      date: new Date().toISOString(),
      wishes
    });

    // 3) Commit updated JSON back to GitHub
    const payload = {
      message: `Add 2027 New Year wishes (${new Date().toISOString().slice(0, 10)})`,
      content: Buffer.from(JSON.stringify(list, null, 2), 'utf8').toString('base64'),
      branch
    };
    if (sha) payload.sha = sha;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload)
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      return res.status(putRes.status).json({ error: 'GitHub commit failed', details: errText });
    }

    return res.status(200).json({ ok: true, count: list.length });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
