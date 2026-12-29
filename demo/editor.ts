// Keep native text selection, undo and keyboard handling in the textarea.
export function editor(input: HTMLTextAreaElement) {
  const numbers = document.querySelector<HTMLElement>('#numbers')!;
  const highlight = document.querySelector<HTMLElement>('#highlight')!;
  function sync() {
    numbers.scrollTop = input.scrollTop;
    highlight.scrollTop = input.scrollTop;
    highlight.scrollLeft = input.scrollLeft;
  }
  input.addEventListener('scroll', sync);
  return () => {
    const text = input.value;
    // Avoid creating a large second DOM representation of imported files.
    const enabled = text.length < 100_000;
    input.parentElement!.classList.toggle('highlighted', enabled);
    highlight.replaceChildren();
    if (!enabled) {
      numbers.textContent = '';
      return;
    }
    const lines = text.split('\n').length;
    numbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
    const tokens = /"(?:[^"\\\n]|\\.)*"(\s*:)?|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/g;
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (const match of text.matchAll(tokens)) {
      const span = document.createElement('span');
      span.className = match[1] ? 'key' : match[0][0] === '"' ? 'string' : 'literal';
      span.textContent = match[0];
      fragment.append(text.slice(start, match.index), span);
      start = match.index + match[0].length;
    }
    fragment.append(text.slice(start) + '\n');
    highlight.append(fragment);
    sync();
  };
}
