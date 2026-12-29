import { generateArticleData } from '../src/test-data/article.data';
import { test, expect } from '../src/fixtures/test.fixture';

test.beforeEach(async ({ realWorld, apiUser }) => {
  await realWorld.authenticateWithToken(apiUser.token);
  await realWorld.openNewArticleEditor();
});

test('Authenticated user can create article', { tag: '@smoke' }, async ({ realWorld }) => {
  const article = generateArticleData();
  await realWorld.createArticle(
    article.title,
    article.description,
    article.articleBody,
    article.tags,
  );
  await realWorld.shouldSeeArticle(article.title);
});

test('Authenticated user can edit created article', async ({ realWorld }) => {
  const originalArticle = generateArticleData();
  const updatedArticle = generateArticleData();
  await realWorld.createArticle(
    originalArticle.title,
    originalArticle.description,
    originalArticle.articleBody,
    originalArticle.tags,
  );
  await realWorld.shouldSeeArticle(originalArticle.title);
  await realWorld.openEditArticlePage();
  await realWorld.shouldSeeEditorTitleValue(originalArticle.title);
  await realWorld.updateArticle(
    updatedArticle.title,
    updatedArticle.description,
    updatedArticle.articleBody,
    updatedArticle.tags,
  );
  await realWorld.shouldSeeArticle(updatedArticle.title);
});

test('Authenticated user can delete created article', async ({
  realWorld,
  articlesApi,
  apiUser,
}) => {
  const article = generateArticleData();
  await realWorld.createArticle(
    article.title,
    article.description,
    article.articleBody,
    article.tags,
  );
  await realWorld.shouldSeeArticle(article.title);
  const slug = await realWorld.getCurrentArticleSlug();
  const beforeDeleteResponse = await articlesApi.getArticle(slug, apiUser.token);
  expect(beforeDeleteResponse.status()).toBe(200);
  await realWorld.deleteArticle();
  await realWorld.shouldSeeAuthenticatedHomePage();
  const afterDeleteResponse = await articlesApi.getArticle(slug, apiUser.token);
  expect(afterDeleteResponse.status()).toBe(404);
});

test('Should reject article creation with empty title', async ({ realWorld }) => {
  const article = generateArticleData();
  await realWorld.fillArticleDescription(article.description);
  await realWorld.fillArticleBody(article.articleBody);
  await realWorld.fillArticleTags(article.tags);
  await realWorld.submitPublishArticle();
  expect(await realWorld.getArticleErrorMessage()).toContain("title can't be blank");
});

test('Should reject article creation with empty description', async ({ realWorld }) => {
  const article = generateArticleData();
  await realWorld.fillArticleTitle(article.title);
  await realWorld.fillArticleBody(article.articleBody);
  await realWorld.fillArticleTags(article.tags);
  await realWorld.submitPublishArticle();
  expect(await realWorld.getArticleErrorMessage()).toContain("description can't be blank");
});

test('Should reject article creation with empty body', async ({ realWorld }) => {
  const article = generateArticleData();
  await realWorld.fillArticleDescription(article.description);
  await realWorld.fillArticleTitle(article.title);
  await realWorld.fillArticleTags(article.tags);
  await realWorld.submitPublishArticle();
  expect(await realWorld.getArticleErrorMessage()).toContain("body can't be blank");
});
