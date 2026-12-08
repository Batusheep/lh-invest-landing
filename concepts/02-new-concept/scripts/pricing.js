(() => {
  document.querySelectorAll('[data-pricing-plan]').forEach(link => {
    link.addEventListener('click', () => {
      const comment = document.getElementById('contact-comment');
      if (!comment) return;
      const request = `Расчёт тарифа «${link.dataset.pricingPlan}»`;
      const lines = comment.value.split('\n');
      if (/^Расчёт тарифа «.*»$/.test(lines[0])) lines.shift();
      const message = lines.join('\n').replace(/^\n+/, '');
      const next = request + (message ? `\n\n${message}` : '');
      if (next.length <= comment.maxLength) {
        comment.value = next;
        comment.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });
})();
