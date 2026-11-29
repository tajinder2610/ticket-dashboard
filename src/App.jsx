import { useCallback, useEffect, useState } from 'react';
import { fetchTickets, updateTicketStatus, STATUSES } from './mockApi.js';

const FILTERS = ['All', ...STATUSES];
const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

export default function App() {
  const [tickets, setTickets] = useState([]); // last successfully saved state
  const [loadState, setLoadState] = useState('loading'); // loading | ready | error
  const [filter, setFilter] = useState('All');
  // attempts[id] = { target, phase: 'saving' | 'error', message? }
  const [attempts, setAttempts] = useState({});
  const [announcement, setAnnouncement] = useState('');

  const load = useCallback(() => {
    setLoadState('loading');
    fetchTickets()
      .then((data) => {
        setTickets(data);
        setLoadState('ready');
      })
      .catch(() => setLoadState('error'));
  }, []);

  useEffect(load, [load]);

  const save = useCallback((ticket, target) => {
    setAttempts((a) => ({ ...a, [ticket.id]: { target, phase: 'saving' } }));
    updateTicketStatus(ticket.id, target)
      .then((saved) => {
        setTickets((list) => list.map((t) => (t.id === saved.id ? saved : t)));
        setAttempts((a) => {
          const { [ticket.id]: _done, ...rest } = a;
          return rest;
        });
        setAnnouncement(`Ticket ${saved.id} saved as ${saved.status}.`);
      })
      .catch((err) => {
        setAttempts((a) => ({
          ...a,
          [ticket.id]: { target, phase: 'error', message: err.message },
        }));
        setAnnouncement(
          `Could not save ticket ${ticket.id} as ${target}. It is still ${ticket.status}.`
        );
      });
  }, []);

  const visible = tickets.filter((t) => filter === 'All' || t.status === filter);
  const count = (f) => (f === 'All' ? tickets.length : tickets.filter((t) => t.status === f).length);

  return (
    <main className="page">
      <header className="head">
        <h1>Support tickets</h1>
        <p className="sub">Change a ticket’s status from the list. Changes are saved to the server.</p>
      </header>

      <div className="filters" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className="chip"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
            {loadState === 'ready' && <span className="chip-count">{count(f)}</span>}
          </button>
        ))}
      </div>

      <section aria-label="Tickets" aria-busy={loadState === 'loading'}>
        {loadState === 'loading' && (
          <p className="state" role="status">Loading tickets…</p>
        )}

        {loadState === 'error' && (
          <div className="state" role="alert">
            <p>Tickets couldn’t be loaded.</p>
            <button type="button" className="btn" onClick={load}>Try again</button>
          </div>
        )}

        {loadState === 'ready' && visible.length === 0 && (
          <div className="state" role="status">
            <p>
              No tickets are {filter === 'All' ? 'available' : `marked “${filter}”`}.
            </p>
            {filter !== 'All' && (
              <button type="button" className="btn" onClick={() => setFilter('All')}>
                Show all tickets
              </button>
            )}
          </div>
        )}

        {loadState === 'ready' && visible.length > 0 && (
          <ul className="list">
            {visible.map((t) => {
              const attempt = attempts[t.id];
              const saving = attempt?.phase === 'saving';
              const failed = attempt?.phase === 'error';
              const selectId = `status-${t.id}`;
              const errId = `error-${t.id}`;
              return (
                <li key={t.id} className={`row${failed ? ' row-failed' : ''}`}>
                  <span className="id">#{t.id}</span>
                  <span className="title">{t.title}</span>
                  <span className={`badge badge-${slug(t.status)}`} data-testid={`saved-status-${t.id}`}>
                    {t.status}
                  </span>
                  <div className="control">
                    <label htmlFor={selectId} className="sr-only">
                      Change status for ticket {t.id}
                    </label>
                    <select
                      id={selectId}
                      value={t.status}
                      disabled={saving}
                      aria-describedby={failed ? errId : undefined}
                      onChange={(e) => save(t, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {saving && <span className="saving" role="status">Saving “{attempt.target}”…</span>}
                  </div>
                  {failed && (
                    <div className="error" id={errId} role="alert">
                      <span>
                        Couldn’t save “{attempt.target}”. Still showing the last saved status: {t.status}.
                      </span>
                      <button type="button" className="btn" onClick={() => save(t, attempt.target)}>
                        Retry save
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="sr-only" aria-live="polite">{announcement}</div>
    </main>
  );
}
