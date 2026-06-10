/* ============================================================
   api.js — Anthropic API integration for AI features
   ============================================================ */

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const AI_MODEL = 'claude-sonnet-4-20250514';

/**
 * Base call to the Anthropic messages API.
 * @param {string} systemPrompt
 * @param {string} userMessage
 * @returns {Promise<string>} - the assistant's text response
 */
async function callAI(systemPrompt, userMessage) {
  const response = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.content[0].text;
}

/**
 * Generate a full blog post body from a title.
 * Updates the textarea in place and shows/hides the loading indicator.
 */
async function generatePostBody(titleEl, bodyEl, loadingEl) {
  const title = titleEl.value.trim();
  if (!title) {
    showToast('Enter a title first.');
    return;
  }

  loadingEl.style.display = 'flex';
  const btn = document.getElementById('ai-write-btn');
  if (btn) btn.disabled = true;

  try {
    const body = await callAI(
      'You are a thoughtful blogger. Write an engaging, personal essay-style blog post body (3-4 paragraphs, no headings, warm conversational tone). Return only the post body text, nothing else.',
      `Write a blog post body for the title: "${title}"`
    );
    bodyEl.value = body.trim();
  } catch (e) {
    showToast('AI generation failed: ' + e.message);
  } finally {
    loadingEl.style.display = 'none';
    if (btn) btn.disabled = false;
  }
}

/**
 * AI-draft a comment for a post.
 * Updates the textarea in place.
 */
async function generateComment(postTitle, textareaEl, btnEl) {
  btnEl.disabled = true;
  btnEl.textContent = 'Thinking…';

  try {
    const comment = await callAI(
      'You are a thoughtful blog reader leaving a genuine, brief comment (1-3 sentences). Be specific to the topic. Return only the comment text.',
      `Write a comment for a blog post titled: "${postTitle}"`
    );
    textareaEl.value = comment.trim();
  } catch (e) {
    showToast('AI comment failed: ' + e.message);
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = '✦ AI Draft';
  }
}
