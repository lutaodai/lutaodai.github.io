document.addEventListener('keydown', event => {
  const control = event.target.closest('[role="button"]');
  if (control && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    control.click();
  }
  if (event.key === 'Escape' && document.body.classList.contains('header-drawer-show')) {
    document.querySelector('.menu-bar').click();
    document.querySelector('.menu-bar').focus();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('mjx-container[display="true"]').forEach(equation => {
    if (equation.scrollWidth > equation.clientWidth) {
      equation.tabIndex = 0;
      equation.setAttribute('aria-label', 'Equation, scroll horizontally to read');
    }
  });
});
