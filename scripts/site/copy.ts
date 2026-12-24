const fa = document.documentElement.lang === 'fa';
async function copyCode(button: HTMLButtonElement) {
  const target = document.getElementById(button.dataset.copy!)!;
  const feedback = button.querySelector('span')!;
  try {
    await navigator.clipboard.writeText(target.textContent);
    feedback.textContent = fa ? 'کپی شد' : 'Copied';
  } catch {
    const selection = window.getSelection();
    selection?.selectAllChildren(target);
    feedback.textContent = fa ? 'دستی کپی کنید' : 'Copy manually';
  }
  setTimeout(() => {
    feedback.textContent = '';
  }, 2000);
}
export function enableCopy() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    button.addEventListener('click', () => void copyCode(button));
  }
}
