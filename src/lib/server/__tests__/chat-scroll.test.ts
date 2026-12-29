import assert from "node:assert/strict";
import { test } from "node:test";

import { scrollTopForQuestion } from "../../chat-scroll";

test("the question moves to the top of the message box", () => {
  // Not scrolled yet, the question is below the box's top.
  assert.equal(scrollTopForQuestion(0, 100, 340), 240);
  // Already scrolled: the distance is added to where the box is.
  assert.equal(scrollTopForQuestion(240, 100, 280), 420);
  // The visitor scrolled past it: back up to it.
  assert.equal(scrollTopForQuestion(500, 100, -20), 380);
  assert.equal(scrollTopForQuestion(240, 100, 100), 240);
  assert.equal(scrollTopForQuestion(0, 100, 90), 0);
});
