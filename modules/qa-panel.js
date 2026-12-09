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

function insideQaHit(event) {
  if (event.pointerType === 'touch') return true;
  const rect = qaTrigger.getBoundingClientRect();
  const style = getComputedStyle(qaTrigger);
  const x = (event.clientX - rect.left) / rect.width * 100;
  const y = (event.clientY - rect.top) / rect.height * 100;
  const left = parseFloat(style.getPropertyValue('--hit-left'));
  const top = parseFloat(style.getPropertyValue('--hit-top'));
  const width = parseFloat(style.getPropertyValue('--hit-width'));
  const height = parseFloat(style.getPropertyValue('--hit-height'));
  return x >= left && x <= left + width && y >= top && y <= top + height;
}
function focusQa(event) {
  if (document.body.dataset.view !== 'board') return;
  if (event && !insideQaHit(event)) return;
  document.querySelectorAll('.project').forEach(project => project.classList.remove('is-hovered'));
  document.querySelector('#board').dataset.hover = 'qa';
  qaTrigger.classList.add('is-hovered');
}
qaTrigger.addEventListener('pointerenter', focusQa);
qaTrigger.addEventListener('pointermove', event => {
  if (insideQaHit(event)) focusQa(event);
  else if (qaTrigger.classList.contains('is-hovered')) {
    qaTrigger.classList.remove('is-hovered');
    if (document.querySelector('#board').dataset.hover === 'qa') document.querySelector('#board').dataset.hover = '';
  }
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
  if (event.detail && !insideQaHit(event)) return;
  // 打开卡片的这次点击不能继续触发画板的空白处关闭逻辑。
  event.stopPropagation();
  buildQaQuestions();
  window.setPortfolioView('qa');
});
document.querySelector('#qa-close').addEventListener('click', () => window.setPortfolioView('board'));
document.querySelector('#qa-paper').addEventListener('click', event => event.stopPropagation());
