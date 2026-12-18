// PREVIEW ONLY: forms check required fields and show a thank-you message,
// but send nothing. Secure delivery to the shop is added in a later step.
export function wirePreviewForms() {
  document.querySelectorAll<HTMLFormElement>('form.js-preview-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const ok = form.querySelector('.form-success');
      form.querySelectorAll<HTMLElement>('input, select, textarea, button').forEach((el) => {
        (el as HTMLInputElement).disabled = true;
      });
      ok?.classList.add('show');
      ok?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}
