/* ============================================================
   views.js — HTML template builders for each view/component
   ============================================================ */

/* ── Helpers ─────────────────────────────────────────────── */

function avatarHtml(initials, color, size = 34) {
  const fontSize = size < 30 ? 11 : 13;
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${fontSize}px;background:${color}">${initials}</div>`;
}

function escAttr(str = '') {
  return str.replace(/"/g, '&quot;');
}

/* ── Nav ─────────────────────────────────────────────────── */

function buildNav() {
  const user = state.currentUser;
  const right = user
    ? `<div class="nav-actions">
         <button class="btn btn-primary btn-sm" onclick="actions.nav('write')">+ Write</button>
         <div class="nav-user">
           ${avatarHtml(user.initials, user.color, 32)}
           <span>${user.username}</span>
         </div>
         <button class="btn btn-ghost btn-sm" onclick="actions.logout()">Sign out</button>
       </div>`
    : `<div class="nav-actions">
         <button class="btn btn-ghost btn-sm" onclick="actions.openModal('login')">Sign in</button>
         <button class="btn btn-primary btn-sm" onclick="actions.openModal('register')">Join</button>
       </div>`;

  return `<nav>
    <div class="logo" onclick="actions.nav('home')">Ink<span>well</span></div>
    ${right}
  </nav>`;
}

/* ── Home view ───────────────────────────────────────────── */

function buildHome() {
  const hero = !state.currentUser
    ? `<div class="hero">
         <h1>Where ideas find their <em>voice</em></h1>
         <p>A community of writers sharing stories, ideas, and perspectives that matter.</p>
         <button class="btn btn-rust" onclick="actions.openModal('register')">Start writing today →</button>
       </div>`
    : '';

  const postsHtml = state.posts.length === 0
    ? `<div class="empty">
         <div class="empty-icon">📝</div>
         <h3>No posts yet</h3>
         <p>Be the first to write something.</p>
       </div>`
    : state.posts.map(p => `
        <div class="post-card" onclick="actions.viewPost('${p.id}')">
          <div class="post-card-meta">
            <span class="tag">${p.category || 'Essay'}</span>
            <span style="font-size:11px;color:var(--muted)">${p.date}</span>
          </div>
          <h3>${p.title}</h3>
          <p>${p.excerpt || p.body.slice(0, 160) + '…'}</p>
          <div class="post-card-footer">
            <div class="post-author">
              ${avatarHtml(p.authorInitials, p.authorColor, 26)}
              <span>${p.author}</span>
            </div>
            <div class="post-stats">
              <span>♥ ${p.likes}</span>
              <span>💬 ${(p.comments || []).length}</span>
            </div>
          </div>
        </div>`).join('');

  return `
    ${hero}
    <div class="section-header">
      <h2>Latest posts</h2>
      <span class="section-count">${state.posts.length} post${state.posts.length !== 1 ? 's' : ''}</span>
    </div>
    <div class="posts-grid">${postsHtml}</div>`;
}

/* ── Post detail view ────────────────────────────────────── */

function buildPost() {
  const p = state.currentPost;
  if (!p) return '';

  const isOwner = state.currentUser && state.currentUser.id === p.userId;
  const readTime = Math.max(1, Math.ceil(p.body.split(/\s+/).length / 200));

  const ownerActions = isOwner
    ? `<button class="btn" onclick="actions.editPost('${p.id}')">Edit post</button>
       <button class="btn" style="color:var(--rust);border-color:var(--rust)"
         onclick="actions.deletePost('${p.id}')">Delete post</button>`
    : '';

  const commentItems = (p.comments || []).map(c => `
    <div class="comment" id="comment-${c.id}">
      <div class="comment-header">
        ${avatarHtml(c.authorInitials, c.authorColor, 28)}
        <strong>${c.author}</strong>
        <span class="comment-date">${c.date}</span>
      </div>
      <div class="comment-body">${c.body}</div>
      ${state.currentUser && state.currentUser.id === c.userId
        ? `<div class="comment-actions">
             <button class="btn btn-ghost btn-sm"
               onclick="actions.deleteComment('${p.id}','${c.id}')">Delete</button>
           </div>`
        : ''}
    </div>`).join('');

  const commentForm = state.currentUser
    ? `<div class="comment-form">
         <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
           <span style="font-size:13px;font-weight:500">Leave a comment</span>
           <button class="btn btn-ghost btn-sm" id="ai-comment-btn"
             onclick="actions.aiDraftComment()">✦ AI Draft</button>
         </div>
         <textarea id="comment-input" placeholder="Share your thoughts…"></textarea>
         <button class="btn btn-primary btn-sm"
           onclick="actions.submitComment('${p.id}')">Post comment</button>
       </div>`
    : `<p style="font-size:13px;color:var(--muted);margin-bottom:1rem">
         <a onclick="actions.openModal('login')">Sign in</a> to leave a comment.
       </p>`;

  return `
    <button class="back-btn" onclick="actions.nav('home')">← Back to posts</button>
    <div class="post-detail-header">
      <div class="tag">${p.category || 'Essay'}</div>
      <h1>${p.title}</h1>
      <div class="post-detail-meta">
        ${avatarHtml(p.authorInitials, p.authorColor, 28)}
        <span>${p.author}</span>
        <span>·</span>
        <span>${p.date}</span>
        <span>·</span>
        <span>${readTime} min read</span>
      </div>
    </div>
    <div class="post-detail-body">${p.body}</div>
    <div class="post-actions">
      <button class="btn" onclick="actions.likePost('${p.id}')">♥ ${p.likes} Likes</button>
      ${ownerActions}
    </div>
    <div class="comments-section">
      <h3>Comments (${(p.comments || []).length})</h3>
      ${commentForm}
      <div class="comments-list">
        ${commentItems || '<p style="font-size:13px;color:var(--muted)">No comments yet. Be the first!</p>'}
      </div>
    </div>`;
}

/* ── Write / Edit view ───────────────────────────────────── */

function buildWrite() {
  const editing = !!state.editPost;
  const ep = state.editPost || {};
  const CATEGORIES = ['Essay', 'Lifestyle', 'Technology', 'Travel', 'Food', 'Culture', 'Science', 'Opinion'];

  const catOptions = CATEGORIES
    .map(c => `<option ${(ep.category || 'Essay') === c ? 'selected' : ''} value="${c}">${c}</option>`)
    .join('');

  const backTarget = editing ? "'post'" : "'home'";

  return `
    <button class="back-btn" onclick="actions.nav(${backTarget})">← Back</button>
    <div class="write-form">
      <h2>${editing ? 'Edit post' : 'Write a post'}</h2>

      <div class="form-group">
        <label>Title</label>
        <input id="write-title" placeholder="What's this about?"
          value="${escAttr(ep.title)}">
      </div>

      <div class="form-group">
        <label>Category</label>
        <select id="write-cat">${catOptions}</select>
      </div>

      <div class="form-group">
        <label>Excerpt
          <span style="font-weight:300;text-transform:none;letter-spacing:0">
            (optional — shown on listing card)
          </span>
        </label>
        <input id="write-excerpt" placeholder="A short summary of your post…"
          value="${escAttr(ep.excerpt)}">
      </div>

      <div class="form-group">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
          <label style="margin:0">Body</label>
          <button class="btn btn-ghost btn-sm" id="ai-write-btn"
            onclick="actions.aiGenerateBody()">✦ Generate with AI</button>
        </div>
        <div class="loading" id="ai-write-loading" style="display:none">
          <div class="spinner"></div>
          <span>Writing your post…</span>
        </div>
        <textarea id="write-body" style="min-height:220px"
          placeholder="Tell your story…">${ep.body || ''}</textarea>
      </div>

      <div class="write-form-actions">
        <button class="btn" onclick="actions.nav(${backTarget})">Cancel</button>
        <button class="btn btn-primary" onclick="actions.submitPost(${editing ? `'${ep.id}'` : 'null'})">
          ${editing ? 'Save changes' : 'Publish post'}
        </button>
      </div>
    </div>`;
}

/* ── Auth modal ──────────────────────────────────────────── */

function buildModal() {
  if (!state.modal) return '';
  const isLogin = state.modal === 'login';

  return `
    <div class="overlay" onclick="actions.closeModalOutside(event)">
      <div class="modal">
        <h2>${isLogin ? 'Welcome back' : 'Join Inkwell'}</h2>
        <p>${isLogin ? 'Sign in to your account to continue.' : 'Create your free account.'}</p>

        <div class="form-group">
          <label>Username</label>
          <input id="auth-username" placeholder="Your username" autocomplete="username">
        </div>
        <div class="form-group">
          <label>Password</label>
          <input id="auth-password" type="password" placeholder="••••••••"
            autocomplete="${isLogin ? 'current-password' : 'new-password'}">
        </div>

        <div id="auth-error" class="error-msg" style="display:none"></div>

        <button class="btn btn-primary" style="width:100%;margin-top:0.5rem"
          onclick="actions.submitAuth('${state.modal}')">
          ${isLogin ? 'Sign in' : 'Create account'}
        </button>

        <div class="form-footer">
          ${isLogin
            ? `Don't have an account? <a onclick="actions.openModal('register')">Sign up</a>`
            : `Already have one? <a onclick="actions.openModal('login')">Sign in</a>`}
          <br>
          <a onclick="actions.closeModal()" style="color:var(--muted)">Cancel</a>
        </div>
      </div>
    </div>`;
}

/* ── Root builder ────────────────────────────────────────── */

function buildApp() {
  let content = '';
  if (state.view === 'home') content = buildHome();
  else if (state.view === 'post')  content = buildPost();
  else if (state.view === 'write') content = buildWrite();

  return `
    <div class="app">
      ${buildNav()}
      <main>${content}</main>
    </div>
    ${buildModal()}
    ${state.toast ? `<div class="toast">${state.toast}</div>` : ''}`;
}
