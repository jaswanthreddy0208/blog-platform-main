/* ============================================================
   storage.js — localStorage helpers and seed data
   ============================================================ */

const STORAGE_KEY = 'inkwell_data';

const SEED_POSTS = [
  {
    id: '1',
    title: 'The Art of Slow Mornings',
    category: 'Lifestyle',
    excerpt: 'In a world that glorifies hustle, choosing to move slowly through the first hours of the day might be the most radical act of self-care.',
    body: `There's a particular quality of light that exists only before 7 AM—a softness that the day burns away once the world wakes up and begins its noise.\n\nI discovered slow mornings by accident. A broken alarm, a cancelled early meeting. The house was quiet. The coffee was hot. I sat by the window and did absolutely nothing for twenty minutes.\n\nIt changed something.\n\nNow I guard those first ninety minutes fiercely. No phone until after breakfast. No news until I've written at least three sentences in my journal. No rushing—even when rushing would technically be possible.\n\nThe research supports this instinct. Cortisol spikes naturally in the morning to help us wake, but reaching for our phones amplifies that spike significantly. We start the day already in a low-grade state of alarm.\n\nSlow mornings aren't about productivity. They're about arriving into your day as yourself, rather than as a reaction to everyone else's urgency.`,
    author: 'Mira Osei',
    authorInitials: 'MO',
    authorColor: '#4a5e4a',
    date: '2024-01-15',
    likes: 42,
    comments: [],
    userId: 'seed1'
  },
  {
    id: '2',
    title: 'Why I Deleted My Maps App for a Month',
    category: 'Technology',
    excerpt: 'An experiment in navigating by intuition, landmarks, and the occasional kind stranger. What I learned surprised me.',
    body: `The idea came from reading about how GPS navigation has changed the way our brains process spatial information. Studies show that heavy GPS users show less activity in the hippocampus—the brain region responsible for spatial memory.\n\nSo I tried an experiment: no maps for 30 days.\n\nThe first week was humbling. I got lost twice going to places I'd been before. I arrived late to dinner because I took three wrong turns. My partner was not entirely amused.\n\nBut something interesting happened around day ten. I started actually looking at streets. Noticing which way the sun was setting. Remembering that the good coffee shop was "the one near the bookstore with the green awning, not the one near the pharmacy."\n\nBy week three, the city had texture again. It was a place I moved through, not a dot I watched navigate a map.\n\nI'm back to using maps now—but differently. I check the route once before I leave, then put the phone away. Mostly, it works.`,
    author: 'James Whitfield',
    authorInitials: 'JW',
    authorColor: '#c0583a',
    date: '2024-01-22',
    likes: 87,
    comments: [],
    userId: 'seed2'
  }
];

function getStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function setStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Storage write error:', e);
  }
}

function initStorage() {
  const stored = getStorage();
  if (!stored.posts) {
    setStorage({ posts: SEED_POSTS, users: [] });
    return SEED_POSTS;
  }
  return stored.posts;
}

function savePost(post) {
  const stored = getStorage();
  const idx = stored.posts.findIndex(p => p.id === post.id);
  if (idx >= 0) stored.posts[idx] = post;
  else stored.posts.unshift(post);
  setStorage(stored);
  return stored.posts;
}

function removePost(id) {
  const stored = getStorage();
  stored.posts = stored.posts.filter(p => p.id !== id);
  setStorage(stored);
  return stored.posts;
}

function getUsers() {
  return getStorage().users || [];
}

function saveUser(user) {
  const stored = getStorage();
  stored.users = [...(stored.users || []), user];
  setStorage(stored);
}
