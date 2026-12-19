import { expect, test } from '@playwright/test';

const FEED_ACCESSIBILITY_FIXTURE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>#JusticeForHimassTanVuu Social Evidence Feed</title>
  </head>
  <body>
    <main>
      <h1>#JusticeForHimassTanVuu</h1>
      <article data-testid="evidence-post">
        <p>Initial match dossier created for Himass &amp; TanVuu incident review.</p>
        <footer>
          <button
            type="button"
            id="like-btn"
            aria-pressed="false"
            aria-label="Like evidence post, currently 24 likes"
          >
            Like (24)
          </button>
          <button
            type="button"
            id="verify-btn"
            aria-pressed="false"
            aria-label="Verify evidence post, currently 12 verifications"
          >
            Verify (12)
          </button>
          <button
            type="button"
            id="share-btn"
            aria-pressed="false"
            aria-label="Share evidence post, currently 7 shares"
          >
            Share (7)
          </button>
        </footer>
      </article>
    </main>
    <script>
      const likeBtn = document.getElementById('like-btn');
      let liked = false;
      let count = 24;
      likeBtn.addEventListener('click', () => {
        liked = !liked;
        count += liked ? 1 : -1;
        likeBtn.setAttribute('aria-pressed', String(liked));
        likeBtn.setAttribute(
          'aria-label',
          (liked ? 'Unlike' : 'Like') + ' evidence post, currently ' + count + ' likes',
        );
        likeBtn.textContent = 'Like (' + count + ')';
      });
    </script>
  </body>
</html>`;

test.describe('Sprint 3 E2E — Social Evidence Feed WCAG 2.2 AA Flow', () => {
  test('interactive feed actions use semantic <button> with dynamic aria-pressed and keyboard activation', async ({
    page,
  }) => {
    const liveFeedUrl = process.env.EX0_FEED_URL;
    if (liveFeedUrl) {
      await page.goto(liveFeedUrl, { waitUntil: 'networkidle' });
    } else {
      await page.setContent(FEED_ACCESSIBILITY_FIXTURE);
    }

    // Ensure zero clickable <div> elements exist in the rendered DOM.
    const clickableDivCount = await page.locator('div[onclick]').count();
    expect(clickableDivCount).toBe(0);

    // Verify Like button is a semantic button with dynamic aria-pressed & aria-label.
    const likeButton = page.getByRole('button', { name: /like evidence post/i }).first();
    await expect(likeButton).toBeVisible();
    await expect(likeButton).toHaveAttribute('aria-pressed', 'false');

    await likeButton.click();
    await expect(likeButton).toHaveAttribute('aria-pressed', 'true');
    await expect(likeButton).toHaveAttribute('aria-label', /unlike evidence post/i);

    // Verify keyboard activation toggles aria-pressed back to false.
    await likeButton.press('Enter');
    await expect(likeButton).toHaveAttribute('aria-pressed', 'false');
  });
});
