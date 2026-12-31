/**
 * The /articles list: every entry has a title, a date, an address and a line.
 * Lives here because CI's unit-test step runs this folder.
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { articleGroups } from "../../articles";

const articles = articleGroups.flatMap((group) => group.articles);

describe("articles list", () => {
  it("gives every entry a title, date, address and line", () => {
    assert.ok(articles.length > 0);
    for (const article of articles) {
      const name = JSON.stringify(article);
      assert.ok(article.title?.trim(), `no title: ${name}`);
      assert.match(article.date ?? "", /^\d{4}-\d{2}-\d{2}$/, name);
      assert.ok(!Number.isNaN(Date.parse(article.date)), `bad date: ${name}`);
      assert.match(
        article.href ?? "",
        /^https:\/\/feroshjacob\.github\.io\/posts\/\S+$/,
        name,
      );
      assert.ok(article.line?.trim(), `no line: ${name}`);
    }
  });

  it("lists no address twice", () => {
    const addresses = articles.map((article) => article.href);
    assert.equal(new Set(addresses).size, addresses.length);
  });

  it("is newest first in each series and between series", () => {
    const isNewestFirst = (dates: string[]) =>
      dates.every((date, i) => i === 0 || dates[i - 1] >= date);

    for (const group of articleGroups) {
      assert.ok(
        isNewestFirst(group.articles.map((article) => article.date)),
        group.name,
      );
    }
    assert.ok(
      isNewestFirst(
        articleGroups
          .filter((group) => group.id !== "other")
          .map((group) => group.articles[0].date),
      ),
    );
  });
});
