// In-memory mock API. State resets on page reload.
const STATUSES = ['Open', 'In progress', 'Resolved'];

let serverTickets = [
  { id: 101, title: 'Invoice PDF fails to download', status: 'Open' },
  { id: 102, title: 'Update billing contact', status: 'In progress' },
  { id: 103, title: 'Duplicate confirmation email', status: 'Resolved' },
];

// Deterministic failure: the very first save attempt (any ticket) is rejected.
// Every later attempt succeeds. Reload the page to reset.
let saveAttempts = 0;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchTickets() {
  await delay(800);
  return serverTickets.map((t) => ({ ...t }));
}

export async function updateTicketStatus(id, status) {
  await delay(600);
  saveAttempts += 1;
  if (saveAttempts === 1) {
    throw new Error('Server unavailable (simulated failure on first save)');
  }
  const ticket = serverTickets.find((t) => t.id === id);
  if (!ticket) throw new Error(`Ticket ${id} not found`);
  if (!STATUSES.includes(status)) throw new Error(`Invalid status: ${status}`);
  serverTickets = serverTickets.map((t) => (t.id === id ? { ...t, status } : t));
  return { ...serverTickets.find((t) => t.id === id) };
}

export { STATUSES };
