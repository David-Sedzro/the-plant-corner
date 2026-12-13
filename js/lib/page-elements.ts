// Helpers the pages share for creating and finding elements on the page.

/** Builds an element with textContent, so catalogue content is treated as plain text. */
export function createTextElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

/**
 * Finds an element and checks it is the kind the code expects, instead of assuming.
 * Searches the whole page unless a narrower root, such as one form, is given.
 */
export function findElement<T extends Element>(
  selector: string,
  type: { new (): T },
  root: ParentNode = document,
): T | null {
  const element = root.querySelector(selector);
  return element instanceof type ? element : null;
}
