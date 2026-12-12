// Animação de Fade In para seções
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  {
    // aparece quando o topo entra 10% acima da base da tela;
    // não depende da altura do elemento (blocos maiores que a tela também aparecem)
    threshold: 0,
    rootMargin: '0px 0px -10% 0px'
  }
);

// Animação de Fade In para a TimeLine
document.querySelectorAll('.fade-in').forEach(el => {
  observer.observe(el);
});

// Barra roxa da TimeLine: preenche conforme o scroll avança pela seção
const timelineLine = document.querySelector('.timeline-line');

if (timelineLine) {
  const timeline = timelineLine.parentElement;
  let ticking = false;

  const updateTimeline = () => {
    const rect = timeline.getBoundingClientRect();
    // ponto de referência: 60% da altura da tela
    const anchor = window.innerHeight * 0.6;
    const progress = Math.min(Math.max((anchor - rect.top) / rect.height, 0), 1);

    timelineLine.style.setProperty('--progress', progress.toFixed(4));
    ticking = false;
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateTimeline);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  // textos traduzidos mudam a altura da timeline
  window.addEventListener('languageChanged', requestUpdate);
  updateTimeline();
}
