/* ============================================================
   actions.js — All user interaction handlers
   Exposed as window.actions so inline onclick="" attributes work.
   ============================================================ */

const actions = {

  /* ── Navigation ─────────────────────────────────────────── */

  nav(view) {
    navigateTo(view);
  },

  /* ── Auth modal ──────────────────────────────────────────── */

  openModal(type) {
    openAuthModal(type);
  },

  closeModal() {
    closeAuthModal();
  },

  closeModalOutside(event) {
    if (event.target.classList.contains('overlay')) closeAuthModal();
  },

  submitAuth(type) {
    const usernameEl = document.getElementById('auth-username');
    const passwordEl = document.getElementById('auth-password');
    const errorEl    = document.getElementById('auth-error');

    const username = usernameEl?.value?.trim() || '';
    const password = passwordEl?.value || '';

    if (!username || !password) {
      errorEl.textContent = 'Please fill in all fields.';
      errorEl.style.display = 'block';
      return;
    }

    if (type === 'login') {
      const ok = doLogin(username, password);
      if (!ok) {
        errorEl.textContent = 'Invalid username or password.';
        errorEl.style.display = 'block';
      } else {
        render();
      }
    } else {
      const ok = doRegister(username, password);
      if (!ok) {
        errorEl.textContent = 'Username already taken. Try another.';
        errorEl.style.display = 'block';
      } else {
        render();
      }
    }
  },

  logout() {
    doLogout();
  },

  /* ── Post interactions ───────────────────────────────────── */

  viewPost(id) {
    openPost(id);
  },

  likePost(id) {
    likePost(id);
  },

  editPost(id) {
    openEditPost(id);
  },

  deletePost(id) {
    if (confirm('Are you sure you want to delete this post? This cannot be undone.')) {
      deletePost(id);
    }
  },

  submitPost(editId) {
    const title   = document.getElementById('write-title')?.value?.trim();
    const body    = document.getElementById('write-body')?.value?.trim();
    const category = document.getElementById('write-cat')?.value;
    const excerpt = document.getElementById('write-excerpt')?.value?.trim();

    if (!title) { showToast('Please enter a title.'); return; }
    if (!body)  { showToast('Post body cannot be empty.'); return; }

    publishPost({
      id: editId !== 'null' ? editId : null,
      title, body, category, excerpt
    });
  },

  /* ── Comments ────────────────────────────────────────────── */

  submitComment(postId) {
    const input = document.getElementById('comment-input');
    const body = input?.value?.trim();
    if (!body) { showToast('Comment cannot be empty.'); return; }
    addComment(postId, body);
  },

  deleteComment(postId, commentId) {
    removeComment(postId, commentId);
  },

  /* ── AI features ─────────────────────────────────────────── */

  async aiGenerateBody() {
    const titleEl   = document.getElementById('write-title');
    const bodyEl    = document.getElementById('write-body');
    const loadingEl = document.getElementById('ai-write-loading');
    if (titleEl && bodyEl && loadingEl) {
      await generatePostBody(titleEl, bodyEl, loadingEl);
    }
  },

  async aiDraftComment() {
    const textareaEl = document.getElementById('comment-input');
    const btnEl      = document.getElementById('ai-comment-btn');
    if (state.currentPost && textareaEl && btnEl) {
      await generateComment(state.currentPost.title, textareaEl, btnEl);
    }
  }
};

// Attach to window so inline onclick attributes can reach it
window.actions = actions;

// Also allow Enter key in auth modal
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && state.modal) {
    actions.submitAuth(state.modal);
  }
});
