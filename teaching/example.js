// Local illustrations. No model calls, storage, tracking or submissions.
(() => {
  const ex = document.querySelector('.example');
  const choices = ex.querySelector('.choices'), result = ex.querySelector('.result'), follow = ex.querySelector('.follow');
  const buttons = [...choices.querySelectorAll('button')];
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      const content = document.getElementById(button.dataset.choice).content.cloneNode(true);
      result.replaceChildren(content);
      follow.hidden = false;
    });
  });
  ex.querySelector('.reset').addEventListener('click', () => {
    buttons.forEach(b => b.removeAttribute('aria-pressed'));
    result.replaceChildren();
    follow.hidden = true;
    buttons[0].focus();
  });
  choices.hidden = false;
})();
