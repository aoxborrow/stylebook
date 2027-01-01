// <copy-button value="…">: a custom element around a button of the page's own. A press copies
// the value and says so for a moment. The markup is in the page, so it reads without
// JavaScript, and this file is all the behavior
class CopyButton extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', this.copy);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.copy);
  }

  copy = () => {
    const button = this.querySelector('button');
    if (!button) return;
    void navigator.clipboard?.writeText(this.getAttribute('value') ?? '').catch(() => undefined);
    const label = button.textContent;
    button.textContent = this.getAttribute('done') ?? 'Copied';
    this.toggleAttribute('data-copied', true);
    setTimeout(() => {
      button.textContent = label;
      this.toggleAttribute('data-copied', false);
    }, 1200);
  };
}

if (!customElements.get('copy-button')) customElements.define('copy-button', CopyButton);
