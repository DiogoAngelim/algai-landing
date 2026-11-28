'use strict';
const get = id => document.getElementById(id);
const menu = get('menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  get('nav').classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
get('nav').addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
function reveal(node) {
  node.classList.remove('arrive');
  void node.offsetWidth;
  node.classList.add('arrive');
}
const buttons = document.querySelectorAll('[data-panel]');
buttons.forEach(button => button.addEventListener('click', () => {
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const panel = get('feature');
  panel.replaceChildren(get('panel-' + button.dataset.panel).content.cloneNode(true));
  reveal(panel);
  if (matchMedia('(max-width:720px)').matches) panel.scrollIntoView({block:'nearest'});
}));
const names = ['Question', 'Expectation', 'Understanding'];
const advance = get('advance');
let step = 0;
let prediction = '';
function renderStep() {
  const prompt = get('prompt');
  const response = get('response');
  get('phase').textContent = names[step] + ' · ' + (step + 1) + ' of 3';
  document.querySelectorAll('.dots i').forEach((dot, i) => dot.classList.toggle('on', i <= step));
  advance.disabled = false;
  if (step === 0) {
    prompt.innerHTML = 'Which is larger,<br>⅔ or ¾?';
    response.textContent = 'Imagine two chocolate bars of the same size.';
    advance.innerHTML = 'Make a prediction <span>→</span>';
  } else if (step === 1) {
    prompt.textContent = 'What do you expect?';
    response.replaceChildren();
    for (const answer of ['⅔', '¾', 'Equal']) {
      const choice = document.createElement('button');
      choice.className = 'pick';
      choice.textContent = answer;
      choice.setAttribute('aria-pressed', 'false');
      choice.addEventListener('click', () => {
        prediction = answer;
        response.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === choice)));
        advance.disabled = false;
      });
      response.append(choice);
    }
    advance.innerHTML = 'Compare with evidence <span>→</span>';
    advance.disabled = true;
  } else {
    prompt.textContent = 'One twelfth makes the difference.';
    response.textContent = 'You predicted ' + prediction + '. With equal-sized pieces, ⅔ is 8/12 and ¾ is 9/12. The second bar has one extra twelfth.';
    advance.innerHTML = 'Try again <span>↺</span>';
  }
  document.querySelector('.fig').classList.toggle('evidence', step === 2);
  reveal(document.querySelector('.stage'));
  prompt.tabIndex = -1;
  prompt.focus({preventScroll: true});
}
advance.addEventListener('click', () => {
  step = (step + 1) % 3;
  if (!step) prediction = '';
  renderStep();
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      reveal(entry.target);
      observer.unobserve(entry.target);
    }
  }, {threshold: .15});
  document.querySelectorAll('.processgrid article,.section h2,.familycard,.closing h2').forEach(el => observer.observe(el));
}
document.querySelectorAll('details').forEach(el => el.addEventListener('toggle', () => {
  if (el.open) reveal(el.querySelector('p'));
}));
