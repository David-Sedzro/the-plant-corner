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

/** Finds an element and checks it is the kind the code expects, instead of assuming. */
export function findElement<T extends Element>(
  selector: string,
  type: { new (): T },
): T | null {
  const element = document.querySelector(selector);
  return element instanceof type ? element : null;
}
