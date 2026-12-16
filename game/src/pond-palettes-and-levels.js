// Pondlight Pairs — the five ponds, their water, and how hard each hunt is.
// Two twin ponds sit side by side. The right pond is the left pond after the
// pond-keeper's otter, Miso, has paddled through and quietly changed a few
// things. Find every change before the light goes.

export const VIEW = { w: 1280, h: 800 };
export const PANEL = { y: 124, w: 604, h: 548, leftX: 24, rightX: 652 };

export const LEVELS = [
  {
    name: 'Dawn Koi Pond', diffs: 7, seconds: 105, objects: 34, hints: 3,
    story: 'Miso paddled through at dawn. What did the otter move?',
    water: ['#7fe3d4', '#2fb3a6', '#157f83'], deep: '#0b5a63',
    sand: '#f2dfae', stone: '#8d9a94', reed: '#2e8b57', lily: '#3fae6a',
    accent: '#ff7a59', sky: '#08323e',
  },
  {
    name: 'Lotus Court', diffs: 9, seconds: 115, objects: 40, hints: 3,
    story: 'The lotus court blooms twice — once honestly, once after Miso.',
    water: ['#a8ecd2', '#4cc38a', '#1d7a5f'], deep: '#0f5744',
    sand: '#f6e7bb', stone: '#93a08d', reed: '#2f7d4f', lily: '#46b96f',
    accent: '#ff8fb2', sky: '#07332a',
  },
  {
    name: 'Reed Maze', diffs: 11, seconds: 125, objects: 46, hints: 3,
    story: 'Tall reeds, tall tales. Miso hides changes in the green.',
    water: ['#8fd8e8', '#35a3c4', '#176b8c'], deep: '#0d4d68',
    sand: '#eed9a4', stone: '#8496a0', reed: '#3d9950', lily: '#3aa876',
    accent: '#ffb347', sky: '#062c3d',
  },
  {
    name: 'Moonlit Tidepool', diffs: 13, seconds: 135, objects: 52, hints: 4,
    story: 'By moonlight the tidepool twins drift apart. Catch them.',
    water: ['#7fb8e8', '#3a6fc4', '#1d3f7d'], deep: '#122a57',
    sand: '#d9d3b8', stone: '#7787a3', reed: '#2e7d6b', lily: '#379e7d',
    accent: '#ffd166', sky: '#071633',
  },
  {
    name: 'Golden Reservoir', diffs: 15, seconds: 150, objects: 58, hints: 4,
    story: 'Last light on the reservoir. Fifteen of Miso\u2019s tricks remain.',
    water: ['#ffe0a3', '#f2a65a', '#b85c38'], deep: '#7d3b26',
    sand: '#f7e3b0', stone: '#a08b74', reed: '#5d8a3c', lily: '#5da653',
    accent: '#e84855', sky: '#3d1a10',
  },
];

export const KOI_COLORS = [
  ['#ffffff', '#e84855'], ['#ffb347', '#ffffff'], ['#ffffff', '#2b2d42'],
  ['#ffd166', '#e84855'], ['#f4f1de', '#f2a65a'], ['#ffffff', '#3a86ff'],
  ['#ff8fa3', '#ffffff'], ['#e9edc9', '#606c38'],
];

export const TOTAL_DIFFS = LEVELS.reduce((s, l) => s + l.diffs, 0);
