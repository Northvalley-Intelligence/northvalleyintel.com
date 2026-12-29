import assert from "node:assert/strict";
import { test } from "node:test";

import { hasMoreBelow, scrollTopForQuestion } from "../../chat-scroll";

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

test("there is more below only while the end of the box is not reached", () => {
  assert.equal(hasMoreBelow(0, 200, 640), true);
  assert.equal(hasMoreBelow(400, 200, 640), true);
  assert.equal(hasMoreBelow(440, 200, 640), false);
  // Zoomed windows leave fractions of a pixel.
  assert.equal(hasMoreBelow(439.2, 200, 640), false);
  // Everything fits.
  assert.equal(hasMoreBelow(0, 200, 200), false);
});
