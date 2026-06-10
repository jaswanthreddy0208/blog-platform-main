/* ============================================================
   state.js — Central application state and mutations
   ============================================================ */

const state = {
  currentUser: null,   // { id, username, initials, color }
  view: 'home',        // 'home' | 'post' | 'write'
  posts: [],
  currentPost: null,
  modal: null,         // 'login' | 'register' | null
  editPost: null,      // post object being edited, or null
  toast: null,
};

/* ── Initialise ─────────────────────────────────────────── */

function initState() {
  state.posts = initStorage();
  state.currentUser = getSessionUser();
}

/* ── Toast ──────────────────────────────────────────────── */

function showToast(msg) {
  state.toast = msg;
  render();
  setTimeout(() => {
    state.toast = null;
    render();
  }, 2500);
}

/* ── Navigation ─────────────────────────────────────────── */

function navigateTo(view) {
  if (view === 'write' && !state.currentUser) {
    openAuthModal('login');
    return;
  }
  if (view !== 'write') state.editPost = null;
  state.view = view;
  if (view === 'home') state.currentPost = null;
  render();
  window.scrollTo(0, 0);
}

/* ── Modal ──────────────────────────────────────────────── */

function openAuthModal(type) {
  state.modal = type;
  render();
  setTimeout(() => {
    const el = document.getElementById('auth-username');
    if (el) el.focus();
  }, 50);
}

function closeAuthModal() {
  state.modal = null;
  render();
}

/* ── Auth actions ────────────────────────────────────────── */

function doLogin(username, password) {
  const user = login(username, password);
  if (!user) return false;
  state.currentUser = user;
  state.modal = null;
  showToast(`Welcome back, ${user.username}!`);
  return true;
}

function doRegister(username, password) {
  const user = register(username, password);
  if (!user) return false;
  state.currentUser = user;
  state.modal = null;
  showToast(`Welcome to Inkwell, ${username}!`);
  return true;
}

function doLogout() {
  logout();
  state.currentUser = null;
  state.view = 'home';
  state.currentPost = null;
  render();
}

/* ── Post actions ────────────────────────────────────────── */

function openPost(id) {
  const post = state.posts.find(p => p.id === id);
  if (!post) return;
  state.currentPost = post;
  state.view = 'post';
  render();
  window.scrollTo(0, 0);
}

function openEditPost(id) {
  state.editPost = { ...state.posts.find(p => p.id === id) };
  state.view = 'write';
  render();
  window.scrollTo(0, 0);
}

function likePost(id) {
  const post = state.posts.find(p => p.id === id);
  if (!post) return;
  post.likes++;
  state.posts = savePost(post);
  state.currentPost = post;
  render();
}

function publishPost({ id, title, body, category, excerpt }) {
  const user = state.currentUser;
  if (!user) { openAuthModal('login'); return; }

  if (id) {
    // Edit existing
    const post = state.posts.find(p => p.id === id);
    Object.assign(post, { title, body, category, excerpt });
    state.posts = savePost(post);
    state.currentPost = post;
    state.editPost = null;
    state.view = 'post';
    showToast('Post updated!');
  } else {
    // New post
    const post = {
      id: Date.now().toString(),
      title, body, category, excerpt,
      author: user.username,
      authorInitials: user.initials,
      authorColor: user.color,
      date: new Date().toISOString().split('T')[0],
      likes: 0,
      comments: [],
      userId: user.id
    };
    state.posts = savePost(post);
    state.currentPost = post;
    state.view = 'post';
    showToast('Post published!');
  }
  render();
}

function deletePost(id) {
  state.posts = removePost(id);
  state.view = 'home';
  state.currentPost = null;
  showToast('Post deleted.');
}

/* ── Comment actions ─────────────────────────────────────── */

function addComment(postId, body) {
  const user = state.currentUser;
  const post = state.posts.find(p => p.id === postId);
  if (!post || !user) return;

  const comment = {
    id: Date.now().toString(),
    body,
    author: user.username,
    authorInitials: user.initials,
    authorColor: user.color,
    date: new Date().toISOString().split('T')[0],
    userId: user.id
  };
  post.comments = [...(post.comments || []), comment];
  state.posts = savePost(post);
  state.currentPost = post;
  showToast('Comment posted!');
}

function removeComment(postId, commentId) {
  const post = state.posts.find(p => p.id === postId);
  if (!post) return;
  post.comments = post.comments.filter(c => c.id !== commentId);
  state.posts = savePost(post);
  state.currentPost = post;
  render();
}
