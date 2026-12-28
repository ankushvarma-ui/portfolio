// Everything you are likely to edit lives in this file.

import stats from './stats.json';

export const me = {
  name: 'Ankush Varma',
  photo: 'profile.webp',
  resume: 'Ankush_Varma_Resume.pdf',
  email: 'pothuriankushvarma@gmail.com',
  github: 'https://github.com/ankushvarma-ui',
  linkedin: 'https://www.linkedin.com/in/ankush-varma-pothuri-4aab88327',
  leetcode: `https://leetcode.com/u/${stats.handles.leetcode}/`,
};

export const repo = (name) => `${me.github}/${name}`;

// One principle per node of the engine, in the order a request meets them.
export const principles = {
  client: { title: 'Idempotency', part: 'Browser', text: 'Networks fail and people tap twice. Each payment carries its own key, so a repeated request returns the first result and nobody is charged again.', used: 'WalletX' },
  limiter: { title: 'Rate limiting', part: 'Gate', text: 'Past 1,000 requests a second, the gate answers 429 and keeps the servers behind it healthy. Push the traffic to the end to see it refuse.', used: 'ChatNest and my API rate limiter' },
  lb: { title: 'Load balancing', part: 'Router', text: 'Requests are shared out evenly, and only among servers that are alive. When one dies, its work moves to the others.', used: 'this simulation' },
  api: { title: 'Horizontal scaling', part: 'Servers', text: 'When one server is full, add another. It works when no server keeps a session to itself, so any server can answer any user.', used: 'this simulation' },
  redis: { title: 'Caching', part: 'Redis', text: 'Repeated reads come from memory. Balances are never cached, because a fast wrong answer is worse than a slow right one.', used: 'WalletX' },
  db: { title: 'ACID transactions', part: 'Database', text: 'Debit, credit, payment and ledger are saved together or not at all. Money never disappears halfway.', used: 'WalletX' },
  queue: { title: 'Background jobs', part: 'Queue', text: 'Slow work waits in a queue, so the user gets an answer now and the rest happens a moment later.', used: 'this simulation' },
};

// The terminal on the first screen of each side: a command and what it prints.
export const terminal = {
  a: [
    ['cat stack.txt', 'Node.js, Express, PostgreSQL, MongoDB, Redis'],
    ['cat walletx/load-test.txt', '6,446 transfers, 300 wallets, 0 duplicate charges'],
  ],
  b: [
    ['cat walletx/throughput.txt', '7 to 420 transfers a second, after one fix'],
    ['cat ratings.txt', `LeetCode ${stats.leetcode.rating}, CodeChef ${stats.codechef.rating}`],
  ],
};

// About me: the question I ask, and what I did about it.
export const questions = [
  ['What if they tap Send twice?', 'Every payment carries its own key. The second tap returns the first result, and nobody pays twice.'],
  ['What if two transfers hit one wallet?', 'The debit goes through only if the balance covers it, inside one transaction that saves everything or nothing.'],
  ['What if the cache is wrong?', 'I never cache a balance. A fast wrong answer is worse than a slow right one.'],
  ['What if the system slows down?', 'I measure before I guess. That is how one connection-pool fix took WalletX from 7 to 420 transfers a second.'],
];

export const walletSteps = [
  'Check the idempotency key',
  'Open one transaction',
  'Debit only if the balance covers it',
  'Credit the other wallet',
  'Write the payment and ledger records',
  'Commit everything, or nothing',
];

export const detailed = [
  {
    name: 'ChatNest',
    repo: 'chatNest',
    text: 'Real-time chat that takes nothing on trust. The token is checked again on every socket event, room passwords are hashed, and messages are filtered before they are stored.',
    stack: 'React, Node.js, Express, Socket.IO, MongoDB, JWT',
    facts: [
      ['10', 'people in a room at most'],
      ['5', 'messages per person every 5 seconds'],
      ['2 h', 'before a room token expires'],
    ],
  },
  {
    name: 'OrganConnect',
    text: 'Organ donation platform for managing donors. Sign-in uses one-time codes, and each resend makes you wait longer, so nobody can flood a phone with messages.',
    stack: 'React, Node.js, Express, MongoDB',
    facts: [
      ['8+', 'REST endpoints on a modular backend'],
      ['5 min', 'before a one-time code expires'],
      ['30 s', 'before a resend, doubling each time'],
    ],
  },
];

// Coding platforms. The numbers live in stats.json, which updates itself (see README).
const { leetcode: lc, codechef: cc, handles } = stats;
export const platforms = [
  {
    name: 'LeetCode', icon: 'leetcode', url: me.leetcode, handle: handles.leetcode,
    stats: [[lc.rating, 'contest rating'], [lc.solved, lc.solvedLabel], [lc.badge, lc.badgeLabel]],
  },
  {
    name: 'CodeChef', icon: 'codechef',
    url: handles.codechef && `https://www.codechef.com/users/${handles.codechef}`,
    handle: handles.codechef || 'Competitive programming',
    stats: [[cc.rating, 'rating'], [`${cc.stars} star`, 'coder'], ...(cc.solved ? [[cc.solved, 'problems solved']] : [])],
  },
];

export const results = [
  ['300+', 'problems solved'],
  [stats.leetcode.rating, 'LeetCode contest rating'],
  ['Top 10', 'finalist, VJ Hackathon 2024'],
  ['Top 100', 'coder, TuringHut contest'],
];
