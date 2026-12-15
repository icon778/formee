module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const type = body && body.type === 'call_me' ? 'call_me' : 'miss_you';

  const repo = process.env.GITHUB_REPO || 'icon778/formee';
  const branch = process.env.GITHUB_BRANCH || 'main';
  const ghToken = process.env.GITHUB_TOKEN || '';
  const appId = process.env.ONESIGNAL_APP_ID || 'eb67509d-6126-4cbe-80b0-ed91dd29c4d5';
  const restKey = process.env.ONESIGNAL_REST_API_KEY || '';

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

      let current = { count: 0, callCount: 0, lastTapped: null, lastCallAt: null, history: [] };
      let sha = null;

      if (getRes.ok) {
        const fileData = await getRes.json();
        sha = fileData.sha;
        const decoded = Buffer.from(fileData.content, 'base64').toString('utf8');
        const parsed = JSON.parse(decoded);
        if (parsed && typeof parsed === 'object') {
          current = {
            count: Number(parsed.count) || 0,
            callCount: Number(parsed.callCount) || 0,
            lastTapped: parsed.lastTapped || null,
            lastCallAt: parsed.lastCallAt || null,
            history: Array.isArray(parsed.history) ? parsed.history : []
          };
        }
      }

      if (type === 'call_me') {
        current.callCount += 1;
        current.lastCallAt = mmtNow;
        current.history = [`📞 Call Me — ${mmtNow}`, ...current.history].slice(0, 20);
      } else {
        current.count += 1;
        current.lastTapped = mmtNow;
        current.history = [`💗 Miss You — ${mmtNow}`, ...current.history].slice(0, 20);
      }
      count = current.count;

      const commitMsg = type === 'call_me'
        ? `📞 Call Me tap #${current.callCount}`
        : `💗 Miss You tap #${count}`;

      const putBody = {
        message: commitMsg,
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
      console.error('GitHub update failed:', err);
    }
  }

  if (restKey) {
    try {
      const heading = type === 'call_me' ? '📞🥺 Call Me Now!' : '🥺💗 I Miss You!';
      const msg = type === 'call_me'
        ? 'သူမင်းနဲ့ အခုချက်ချင်း ဖုန်းပြောချင်နေတယ် 📞💖'
        : (count ? `သူက မင်းကို လွမ်းနေပါတယ် 💖 (စုစုပေါင်း: ${count} ကြိမ်)` : 'သူက မင်းကို လွမ်းနေပါတယ် 💖');

      await fetch('https://api.onesignal.com/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Key ${restKey}`
        },
        body: JSON.stringify({
          app_id: appId,
          target_channel: 'push',
          filters: [
            { field: 'tag', key: 'role', relation: '=', value: 'admin' }
          ],
          headings: { en: heading },
          contents: { en: msg },
          url: 'https://formee-five.vercel.app/admin.html'
        })
      });
    } catch (err) {
      console.error('OneSignal admin notify failed:', err);
    }
  }

  return res.status(200).json({ ok: true, type, count, lastTapped: mmtNow });
};
