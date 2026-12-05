const qaTrigger = document.querySelector('#qa-trigger');
const qaQuestions = document.querySelector('#qa-questions');
qaQuestions.classList.add('about-accordion');

let qaBuilt = false;
function buildQaQuestions() {
  if (qaBuilt) return;
  qaBuilt = true;
  window.QA_TOPICS.forEach(([question, answer]) => {
  const item = document.createElement('details');
  item.className = 'about-item';
  const heading = document.createElement('summary');
  const content = document.createElement('div');
  const title = document.createElement('span');
  title.textContent = question;
  const triangle = document.createElement('span');
  triangle.className = 'about-triangle';
  triangle.setAttribute('aria-hidden', 'true');
  heading.append(title, triangle);
  content.className = 'about-detail';
  content.innerHTML = answer;
  item.append(heading, content);
  qaQuestions.append(item);
  });
}

qaTrigger.addEventListener('pointerenter', () => {
  if (document.body.dataset.view !== 'board') return;
  document.querySelectorAll('.project').forEach(project => project.classList.remove('is-hovered'));
  document.querySelector('#board').dataset.hover = 'qa';
  qaTrigger.classList.add('is-hovered');
});
qaTrigger.addEventListener('pointerleave', () => {
  if (document.querySelector('#board').dataset.hover === 'qa') document.querySelector('#board').dataset.hover = '';
  qaTrigger.classList.remove('is-hovered');
});
qaTrigger.addEventListener('focus', () => {
  if (document.body.dataset.view === 'board') {
    document.querySelector('#board').dataset.hover = 'qa';
    qaTrigger.classList.add('is-hovered');
  }
});
qaTrigger.addEventListener('blur', () => {
  if (document.querySelector('#board').dataset.hover === 'qa') document.querySelector('#board').dataset.hover = '';
  qaTrigger.classList.remove('is-hovered');
});
qaTrigger.addEventListener('click', event => {
  // 打开卡片的这次点击不能继续触发画板的空白处关闭逻辑。
  event.stopPropagation();
  buildQaQuestions();
  window.setPortfolioView('qa');
});
document.querySelector('#qa-close').addEventListener('click', () => window.setPortfolioView('board'));
document.querySelector('#qa-paper').addEventListener('click', event => event.stopPropagation());
