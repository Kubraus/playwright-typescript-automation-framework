import { BasePage } from './base.page';
import { Locator, Page, expect } from '@playwright/test';

export class ProfilePage extends BasePage {
  private readonly authorName: Locator;
  private readonly followButton: Locator;
  private readonly unfollowButton: Locator;
  private readonly favoritedPostsTab: Locator;
  private readonly myPostsTab: Locator;
  private readonly articlesList: Locator;

  constructor(page: Page) {
    super(page);
    this.authorName = page.locator('.user-info h4');
    this.followButton = page.getByRole('button', { name: /^Follow\b/i });
    this.followButton = page.getByRole('button', { name: /\bFollow\b/i });
    this.unfollowButton = page.getByRole('button', { name: /\bUnfollow\b/i });
    this.favoritedPostsTab = page.getByRole('link', { name: /Favorited Posts/i });
    this.myPostsTab = page.getByRole('link', { name: /My Posts/i });
    this.articlesList = page.locator('.preview-link');
  }

  async clickFollow(): Promise<void> {
    await this.click(this.followButton);
  }

  async clickUnfollow(): Promise<void> {
    await this.click(this.unfollowButton);
  }

  getAuthorName(): Locator {
    return this.authorName;
  }

  getFollowButton(): Locator {
    return this.followButton;
  }

  getUnfollowButton(): Locator {
    return this.unfollowButton;
  }

  getMyPostsTab(): Locator {
    return this.myPostsTab;
  }

  getArticlesList(): Locator {
    return this.articlesList;
  }

  async clickFavoritedPostsTab(): Promise<void> {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) => {
        const url = new URL(response.url());

        return (
          url.pathname === '/api/articles' &&
          url.searchParams.has('favorited') &&
          response.request().method() === 'GET'
        );
      }),
      this.click(this.favoritedPostsTab),
    ]);

    expect(response.status()).toBe(200);
  }

  getFavoritedPostsTab(): Locator {
    return this.favoritedPostsTab;
  }

  getArticleTitle(title: string): Locator {
    return this.articlesList.getByRole('heading', { name: title });
  }

  async openProfile(username: string): Promise<void> {
    const response = await this.page.goto(`/profile/${encodeURIComponent(username)}`);
    expect([200, 304], 'Profile page navigation failed').toContain(response?.status());
    await expect(this.authorName).toHaveText(username);
  }

  async removeArticleFromFavorites(title: string, slug: string): Promise<void> {
    const articleCard = this.page.locator('.article-preview').filter({
      has: this.page.getByRole('heading', {
        name: title,
        exact: true,
      }),
    });

    const [response] = await Promise.all([
      this.page.waitForResponse((response) => {
        const pathname = new URL(response.url()).pathname;

        return (
          pathname === `/api/articles/${slug}/favorite` && response.request().method() === 'DELETE'
        );
      }),
      this.click(articleCard.getByRole('button')),
    ]);

    expect(response.status()).toBe(200);
  }

  getEmptyArticlesMessage(): Locator {
    return this.page.getByText('No articles are here... yet.', {
      exact: true,
    });
  }
}
