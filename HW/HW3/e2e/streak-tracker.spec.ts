import { expect, test } from '@playwright/test';

test.describe('Man Dan FC Streak Tracker E2E', () => {
  test('displays baseline 2nd-from-bottom state and handles streak-edge updates', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: 'Man Dan FC Crisis & Table Tracker',
        level: 1,
      })
    ).toBeVisible();

    const streakCount = page.getByTestId('losing-streak-count');
    const position = page.getByTestId('relegation-position');
    const safetyDelta = page.getByTestId('safety-delta');

    await expect(streakCount).toHaveText('5');
    await expect(position).toHaveText('2nd from Bottom');
    await expect(safetyDelta).toHaveText('-4 pts');

    await page.getByRole('button', { name: 'Record Loss' }).click();
    await expect(streakCount).toHaveText('6');

    await page.getByRole('button', { name: 'Record Win' }).click();
    await expect(streakCount).toHaveText('0');
    await expect(safetyDelta).toHaveText('-1 pts');

    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(streakCount).toHaveText('5');
  });

  test('filters post-match fan reaction stories with accessible aria-pressed states', async ({
    page,
  }) => {
    await page.goto('/');

    const hopefulBtn = page.getByRole('button', { name: 'Hopeful' });
    await hopefulBtn.click();
    await expect(hopefulBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByText('Academy keeper kept us alive in the second half')
    ).toBeVisible();

    const allBtn = page.getByRole('button', { name: 'All Reactions' });
    await allBtn.click();
    await expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByText('Five straight defeats and zero midfield control')
    ).toBeVisible();
  });
});
