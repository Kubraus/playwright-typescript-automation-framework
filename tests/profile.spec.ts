import { test } from '../src/fixtures/test.fixture';
import { generateArticleData } from '../src/test-data/article.data';

test('Should display author posts on profile', async ({ realWorld }) => {
  await realWorld.openHomePage();
  await realWorld.shouldSeeHomePage();
  const authorName = await realWorld.getFirstAuthorName();
  await realWorld.openFirstAuthorProfile();
  await realWorld.shouldSeeProfileAuthorName(authorName);
  await realWorld.shouldSeeMyPostsTab();
  await realWorld.shouldArticlesListNotBeEmpty();
});

test('Should follow another user', async ({ realWorld, readerUser }) => {
  await realWorld.authenticateWithToken(readerUser.token);
  await realWorld.shouldSeeAuthenticatedHomePage();
  const authorName = await realWorld.getFirstAuthorName();
  await realWorld.openFirstAuthorProfile();
  await realWorld.shouldSeeProfileAuthorName(authorName);
  await realWorld.clickFollowButton();
  await realWorld.shouldSeeUnfollowButton(authorName);
});

test('Should unfollow another user', async ({ realWorld, readerUser }) => {
  await realWorld.authenticateWithToken(readerUser.token);
  await realWorld.shouldSeeAuthenticatedHomePage();
  const authorName = await realWorld.getFirstAuthorName();
  await realWorld.openFirstAuthorProfile();
  await realWorld.shouldSeeProfileAuthorName(authorName);
  await realWorld.clickFollowButton();
  await realWorld.shouldSeeUnfollowButton(authorName);
  await realWorld.clickUnfollowButton();
  await realWorld.shouldSeeFollowButton(authorName);
});

test('Should redirect unauthenticated user to login when following author', async ({
  realWorld,
}) => {
  await realWorld.openHomePage();
  await realWorld.shouldSeeHomePage();
  const authorName = await realWorld.getFirstAuthorName();
  await realWorld.openFirstAuthorProfile();
  await realWorld.shouldSeeProfileAuthorName(authorName);
  await realWorld.clickFollowButton();
  await realWorld.shouldSeeLoginPage();
});

test('Should display favorited article on another user profile', async ({
  realWorld,
  articlesApi,
  authorUser,
  readerUser,
}) => {
  const article = generateArticleData();
  const createdArticle = await articlesApi.createArticleAndReturnData(
    article.title,
    article.description,
    article.articleBody,
    [article.tags],
    authorUser.token,
  );
  try {
    await articlesApi.waitUntilArticleExists(createdArticle.slug, readerUser.token);
    await articlesApi.favoriteArticleAndReturnData(createdArticle.slug, readerUser.token);
    await realWorld.authenticateWithToken(authorUser.token);
    await realWorld.openUserProfile(readerUser.username);
    await realWorld.shouldSeeProfileAuthorName(readerUser.username);
    await realWorld.openFavoritedPosts();
    await realWorld.shouldSeeFavoritedPostsTab();
    await realWorld.shouldSeeArticleWithTitle(createdArticle.title);
  } finally {
    await articlesApi.deleteArticle(createdArticle.slug, authorUser.token);
  }
});

test('Should display favorited article on user profile', async ({ realWorld, readerUser }) => {
  await realWorld.authenticateWithToken(readerUser.token);
  await realWorld.shouldSeeAuthenticatedHomePage();
  const articleTitle = await realWorld.getFirstArticleTitle();
  await realWorld.clickFavoriteButtonOnTheFirstArticle();
  await realWorld.shouldFirstArticleBeFavorited();
  await realWorld.openUserProfile(readerUser.username);
  await realWorld.openFavoritedPosts();
  await realWorld.shouldSeeFavoritedPostsTab();
  await realWorld.shouldSeeArticleWithTitle(articleTitle);
});

test('Should remove favorited article from user profile', async ({
  realWorld,
  articlesApi,
  authorUser,
  readerUser,
}) => {
  const article = generateArticleData();

  const createdArticle = await articlesApi.createArticleAndReturnData(
    article.title,
    article.description,
    article.articleBody,
    [article.tags],
    authorUser.token,
  );

  try {
    await articlesApi.waitUntilArticleExists(createdArticle.slug, readerUser.token);

    await articlesApi.favoriteArticleAndReturnData(createdArticle.slug, readerUser.token);

    await realWorld.authenticateWithToken(readerUser.token);
    await realWorld.openUserProfile(readerUser.username);
    await realWorld.openFavoritedPosts();
    await realWorld.shouldSeeFavoritedPostsTab();
    await realWorld.shouldSeeArticleWithTitle(createdArticle.title);

    await realWorld.removeArticleFromFavorites(createdArticle.title, createdArticle.slug);

    await realWorld.openUserProfile(readerUser.username);
    await realWorld.openFavoritedPosts();
    await realWorld.shouldSeeFavoritedPostsTab();
    await realWorld.shouldSeeEmptyArticlesList();
    await realWorld.shouldNotSeeArticleWithTitle(createdArticle.title);
  } finally {
    await articlesApi.deleteArticle(createdArticle.slug, authorUser.token);
  }
});
