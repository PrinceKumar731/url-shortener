const shortenForm = document.getElementById('shorten-form');
const statsForm = document.getElementById('stats-form');
const shortenResult = document.getElementById('shorten-result');
const statsResult = document.getElementById('stats-result');
const totalUrls = document.getElementById('total-urls');
const totalClicks = document.getElementById('total-clicks');
const overviewTable = document.getElementById('overview-table');
const apiStatus = document.getElementById('api-status');
const baseUrlLabel = document.getElementById('base-url-label');

baseUrlLabel.textContent = window.location.origin;

function toLocalDate(value) {
  if (!value) {
    return 'Never';
  }

  return new Date(value).toLocaleString();
}

function showResult(target, html, isError = false) {
  target.classList.remove('hidden', 'error');
  if (isError) {
    target.classList.add('error');
  }
  target.innerHTML = html;
}

function getErrorMessage(error) {
  if (error && error.message) {
    return error.message;
  }

  return 'Unexpected error.';
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || 'Request failed.');
  }

  return payload;
}

async function refreshOverview() {
  try {
    const data = await fetchJson('/api/analytics/overview');
    totalUrls.textContent = String(data.totalUrls);
    totalClicks.textContent = String(data.totalClicks);

    if (!data.recentUrls.length) {
      overviewTable.innerHTML =
        '<p class="muted">No shortened URLs have been created yet.</p>';
      return;
    }

    const rows = data.recentUrls
      .map(
        (item) => `
          <tr>
            <td><a href="/${item.code}" target="_blank" rel="noreferrer">${item.code}</a></td>
            <td><a href="${item.originalUrl}" target="_blank" rel="noreferrer">${item.originalUrl}</a></td>
            <td>${item.clicks}</td>
            <td>${toLocalDate(item.createdAt)}</td>
            <td>${toLocalDate(item.lastAccessed)}</td>
          </tr>
        `
      )
      .join('');

    overviewTable.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Original URL</th>
            <th>Clicks</th>
            <th>Created</th>
            <th>Last Accessed</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  } catch (error) {
    overviewTable.innerHTML = `<p class="muted">${getErrorMessage(error)}</p>`;
  }
}

shortenForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(shortenForm);
  const expiresAt = formData.get('expiresAt');
  const payload = {
    url: formData.get('url'),
  };

  if (formData.get('customCode')) {
    payload.customCode = formData.get('customCode');
  }

  if (expiresAt) {
    payload.expiresAt = new Date(expiresAt).toISOString();
  }

  try {
    const data = await fetchJson('/api/shorten', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    showResult(
      shortenResult,
      `
        <strong>Short URL created</strong>
        <p><a href="${data.shortUrl}" target="_blank" rel="noreferrer">${data.shortUrl}</a></p>
        <p class="muted">Code: ${data.code}</p>
        <p class="muted">Expires: ${toLocalDate(data.expiresAt)}</p>
      `
    );
    shortenForm.reset();
    refreshOverview();
  } catch (error) {
    showResult(shortenResult, `<strong>${getErrorMessage(error)}</strong>`, true);
  }
});

statsForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(statsForm);
  const code = formData.get('code');

  try {
    const data = await fetchJson(`/api/stats/${encodeURIComponent(code)}`);
    showResult(
      statsResult,
      `
        <strong>Stats for ${data.code}</strong>
        <p><a href="${data.shortUrl}" target="_blank" rel="noreferrer">${data.shortUrl}</a></p>
        <p class="muted">Original: ${data.originalUrl}</p>
        <p class="muted">Clicks: ${data.clicks}</p>
        <p class="muted">Created: ${toLocalDate(data.createdAt)}</p>
        <p class="muted">Last accessed: ${toLocalDate(data.lastAccessed)}</p>
        <p class="muted">Expires: ${toLocalDate(data.expiresAt)}</p>
      `
    );
  } catch (error) {
    showResult(statsResult, `<strong>${getErrorMessage(error)}</strong>`, true);
  }
});

async function init() {
  try {
    await fetchJson('/health');
    apiStatus.textContent = 'Online';
  } catch (_error) {
    apiStatus.textContent = 'Offline';
  }

  refreshOverview();
}

init();
