export const PAGE_POINTS = Object.freeze({
  '/': 1,
  '/docs': 3,
  '/case-studies': 5,
  '/pricing': 10,
  '/demo': 20,
});

export function summarizeEvents(events, days, now = new Date()) {
  const accounts = new Map();
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);

  const activity = new Map();
  for (let offset = days - 1; offset >= 0; offset--) {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() - offset);
    activity.set(date.toISOString().slice(0, 10), 0);
  }

  for (const event of events) {
    const date = event.occurredAt.toISOString().slice(0, 10);
    if (!activity.has(date) || event.occurredAt > now) continue;

    const account = accounts.get(event.domain) ?? {
      domain: event.domain,
      score: 0,
      visits: 0,
      lastSeen: event.occurredAt,
    };
    account.score = Math.min(100, account.score + (PAGE_POINTS[event.page] ?? 0));
    account.visits += 1;
    if (event.occurredAt > account.lastSeen) account.lastSeen = event.occurredAt;
    accounts.set(event.domain, account);
    activity.set(date, activity.get(date) + 1);
  }

  const prospects = [...accounts.values()]
    .map(account => ({
      ...account,
      intent: account.score >= 45 ? 'High' : account.score >= 20 ? 'Medium' : 'Low',
    }))
    .sort((a, b) => b.score - a.score || b.lastSeen - a.lastSeen || a.domain.localeCompare(b.domain));

  return {
    prospects,
    activity: [...activity].map(([date, visits]) => ({ date, visits })),
    visits: [...activity.values()].reduce((total, visits) => total + visits, 0),
    highIntent: prospects.filter(account => account.intent === 'High').length,
  };
}

export function normalizeDomain(value) {
  const domain = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return domain.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)
    ? domain
    : null;
}
