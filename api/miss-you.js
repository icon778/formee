module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const repo = process.env.GITHUB_REPO || 'icon778/formee';
  const branch = process.env.GITHUB_BRANCH || 'main';
  const ghToken = process.env.GITHUB_TOKEN || '';

  const mmtNow = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Yangon',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(new Date());

  let count = null;

  if (ghToken) {
    try {
      const ghUrl = `https://api.github.com/repos/${repo}/contents/miss-you.json?ref=${encodeURIComponent(branch)}`;
      const getRes = await fetch(ghUrl, {
        headers: {
          'Accept': 'application/vnd.github+json',
          'Authorization': `Bearer ${ghToken}`
        }
      });

      let current = { count: 0, lastTapped: null, history: [] };
      let sha = null;

      if (getRes.ok) {
        const fileData = await getRes.json();
        sha = fileData.sha;
        const decoded = Buffer.from(fileData.content, 'base64').toString('utf8');
        const parsed = JSON.parse(decoded);
        if (parsed && typeof parsed === 'object') {
          current = {
            count: Number(parsed.count) || 0,
            lastTapped: parsed.lastTapped || null,
            history: Array.isArray(parsed.history) ? parsed.history : []
          };
        }
      }

      current.count += 1;
      current.lastTapped = mmtNow;
      current.history = [mmtNow, ...current.history].slice(0, 20);
      count = current.count;

      const putBody = {
        message: `💗 Miss You tap #${count}`,
        content: Buffer.from(JSON.stringify(current, null, 2) + '\n', 'utf8').toString('base64'),
        branch
      };
      if (sha) putBody.sha = sha;

      await fetch(`https://api.github.com/repos/${repo}/contents/miss-you.json`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/vnd.github+json',
          'Authorization': `Bearer ${ghToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(putBody)
      });
    } catch (err) {
      console.error('GitHub miss-you update failed:', err);
    }
  }

  return res.status(200).json({ ok: true, count, lastTapped: mmtNow });
};
