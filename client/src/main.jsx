import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const pages = {
  '/': 'Home',
  '/docs': 'Product documentation',
  '/case-studies': 'Case studies',
  '/pricing': 'Pricing',
  '/demo': 'Request a demo',
};
const number = new Intl.NumberFormat('en-IN');
const dayLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dateLabel = value => dayLabel.format(new Date(value));
const nextStatus = { planned: 'active', active: 'completed' };

async function api(path, options = {}) {
  const { body, ...init } = options;
  const response = await fetch(`/api${path}`, {
    ...init,
    ...(body && { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request failed.');
  return data;
}

function ActivityChart({ activity }) {
  const max = Math.max(1, ...activity.map(day => day.visits));
  const tickEvery = activity.length === 30 ? 5 : 1;

  return <section className="panel activity">
    <div className="panel-title"><h2>Website activity</h2><span>Page visits per day · UTC</span></div>
    <div className="chart-scroll">
      <div className={`chart ${activity.length === 30 ? 'dense' : ''}`} aria-label="Daily page visits">
        {activity.map((day, index) => <div className="chart-col" key={day.date}>
          <div className="bar-slot">
            <div className="bar" style={{ '--height': `${100 * day.visits / max}%` }}
              role="img" aria-label={`${dateLabel(day.date)}: ${day.visits} visits`}
              title={`${dateLabel(day.date)}: ${day.visits} visits`} />
          </div>
          <div className="chart-label">{index % tickEvery === 0 ? dateLabel(day.date) : ' '}</div>
        </div>)}
      </div>
    </div>
  </section>;
}

function App() {
  const [view, setView] = useState('Overview');
  const [days, setDays] = useState(7);
  const [dashboard, setDashboard] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [selected, setSelected] = useState([]);
  const [campaignName, setCampaignName] = useState('');
  const [domain, setDomain] = useState('formant.example');
  const [page, setPage] = useState('/pricing');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    setLoading(true);
    setError('');
    Promise.all([api(`/dashboard?days=${days}`, options), api('/campaigns', options)])
      .then(([summary, list]) => {
        setDashboard(summary);
        setCampaigns(list);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [days, refresh]);

  async function submit(path, options, success) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await api(path, options);
      success(result);
      setRefresh(previous => previous + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function recordVisit(event) {
    event.preventDefault();
    submit('/events', { method: 'POST', body: { eventId: crypto.randomUUID(), domain, page } },
      () => setNotice(`Recorded ${pages[page].toLowerCase()} activity for ${domain.trim().toLowerCase()}.`));
  }

  function createCampaign(event) {
    event.preventDefault();
    submit('/campaigns', { method: 'POST', body: { name: campaignName, domains: selected } }, () => {
      setCampaignName('');
      setSelected([]);
      setView('Campaigns');
      setNotice('Campaign saved.');
    });
  }

  const accounts = dashboard?.prospects ?? [];
  const filtered = accounts.filter(account => account.domain.includes(search.trim().toLowerCase()));

  return <>
    <header className="topbar">
      <div className="frame nav">
        <a href="#overview" className="brand" onClick={() => setView('Overview')}>
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MarketPulse
        </a>
        <nav aria-label="Main navigation">
          {['Overview', 'Campaigns'].map(tab => <button key={tab} type="button"
            aria-current={view === tab ? 'page' : undefined} onClick={() => setView(tab)}>{tab}</button>)}
        </nav>
        <span className="workspace"><span /> Demo workspace</span>
      </div>
    </header>
    <main id="overview" className="frame">
      <div className="title-row">
        <div>
          <h1>{view === 'Overview' ? 'Account intent' : 'Campaigns'}</h1>
          <p>{view === 'Overview' ? 'See which accounts are showing interest in your product.' : 'Review saved target lists and track outreach status.'}</p>
        </div>
        {view === 'Overview' && <label className="period">
          <span className="sr-only">Date range</span>
          <select value={days} onChange={event => { setDays(Number(event.target.value)); setSelected([]); }} disabled={busy}>
            <option value="7">Last 7 days</option><option value="30">Last 30 days</option>
          </select>
        </label>}
      </div>
      {error && <div role="alert" className="feedback error">{error} <button onClick={() => setRefresh(previous => previous + 1)}>Reload data</button></div>}
      {notice && <p role="status" className="feedback">{notice}</p>}
      {!dashboard && loading && <p role="status">Loading MarketPulse…</p>}

      {view === 'Overview' && <>
        {dashboard && <>
          <div className="metrics">
            <article><span>Visiting accounts</span><strong>{number.format(accounts.length)}</strong><small>Distinct company domains</small></article>
            <article><span>High-intent accounts</span><strong>{number.format(dashboard.highIntent)}</strong><small>Intent score of 45 or higher</small></article>
            <article><span>Page visits</span><strong>{number.format(dashboard.visits)}</strong><small>Recorded events in this period</small></article>
          </div>
          <div className="overview-grid">
            <ActivityChart activity={dashboard.activity} />
            <section className="panel simulator">
              <div className="panel-title"><h2>Simulate a visit</h2><span>Record activity on the fictional ERP site.</span></div>
              <form onSubmit={recordVisit}>
                <label>Company domain<input required maxLength="253" value={domain} onChange={event => setDomain(event.target.value)} /></label>
                <label>Page visited<select value={page} onChange={event => setPage(event.target.value)}>
                  {Object.entries(pages).map(([path, name]) => <option value={path} key={path}>{name}</option>)}
                </select></label>
                <button className="primary" disabled={busy}>Record visit</button>
              </form>
            </section>
          </div>
          <section className="panel accounts">
            <div className="panel-title table-heading">
              <div><h2>Prospect accounts</h2><span>Ranked by recent activity and intent score.</span></div>
              <label><span className="sr-only">Search domains</span><input type="search" placeholder="Search domains" value={search} onChange={event => setSearch(event.target.value)} /></label>
            </div>
            {filtered.length ? <div className="table-scroll">
              <table><thead><tr><th scope="col">Select</th><th scope="col">Company</th><th scope="col">Intent</th><th scope="col">Score</th><th scope="col">Visits</th><th scope="col">Last seen</th></tr></thead>
                <tbody>{filtered.map(account => <tr key={account.domain}>
                  <td><input type="checkbox" aria-label={`Select ${account.domain}`} checked={selected.includes(account.domain)}
                    disabled={busy || (selected.length === 50 && !selected.includes(account.domain))}
                    onChange={event => setSelected(previous => event.target.checked
                      ? [...previous, account.domain] : previous.filter(item => item !== account.domain))} /></td>
                  <th scope="row">{account.domain}</th>
                  <td><span className={`pill ${account.intent.toLowerCase()}`}>{account.intent}</span></td>
                  <td><div className="score"><meter min="0" max="100" value={account.score} aria-label={`Intent score for ${account.domain}`} />{account.score}</div></td>
                  <td>{account.visits}</td><td>{dateLabel(account.lastSeen)}</td>
                </tr>)}</tbody>
              </table>
            </div> : <p className="empty">{search ? 'No domains match your search.' : 'Record a visit to add your first account.'}</p>}
            {selected.length > 0 && <form className="campaign-form" onSubmit={createCampaign}>
              <strong>{selected.length} selected</strong>
              <label><span className="sr-only">Campaign name</span><input required maxLength="80" placeholder="Campaign name" value={campaignName} onChange={event => setCampaignName(event.target.value)} /></label>
              <button className="primary" disabled={busy}>Save campaign</button>
            </form>}
          </section>
        </>}
      </>}
      {view === 'Campaigns' && <section className="panel accounts">
        {campaigns.length ? <div className="table-scroll"><table>
          <thead><tr><th scope="col">Campaign</th><th scope="col">Accounts</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
          <tbody>{campaigns.map(campaign => <tr key={campaign._id}>
            <th scope="row">{campaign.name}</th><td>{campaign.domains.join(', ')}</td>
            <td><span className={`pill ${campaign.status}`}>{campaign.status}</span></td>
            <td>{nextStatus[campaign.status] && <button className="secondary" disabled={busy}
              onClick={() => submit(`/campaigns/${campaign._id}`, { method: 'PATCH', body: { status: nextStatus[campaign.status] } },
                () => setNotice('Campaign status updated.'))}>
              {campaign.status === 'planned' ? 'Start campaign' : 'Mark complete'}
            </button>}</td>
          </tr>)}</tbody>
        </table></div> : <p className="empty">Select prospect accounts in Overview to create a campaign.</p>}
      </section>}
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
