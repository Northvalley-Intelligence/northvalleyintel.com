/**
 * Where the chat's message box has to scroll so that the visitor's newest
 * question sits at its top and the answer follows. Both tops are viewport
 * positions, as getBoundingClientRect gives them; the browser itself stops at
 * the end of the box.
 */
export function scrollTopForQuestion(
  scrollTop: number,
  boxTop: number,
  questionTop: number,
) {
  return Math.max(0, scrollTop + questionTop - boxTop);
}
