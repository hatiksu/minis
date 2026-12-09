const menu=document.querySelector('#menu'),nav=document.querySelector('nav');menu.onclick=()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));const feeds=[...document.querySelectorAll('[data-feed]')];let photos=[],channel='all';const d=document.createElement('dialog');d.innerHTML='<button>Закрыть ×</button><img alt="Фото minis">';document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};function render(){for(const el of feeds){const mode=el.dataset.feed;const list=photos.filter(p=>channel==='all'||p.channel===channel).slice(0,mode==='hero'?1:mode==='preview'?3:photos.length);if(!list.length){if(mode!=='hero')el.textContent='Фото появятся после синхронизации с Telegram.';continue}el.replaceChildren();for(const p of list){const img=document.createElement('img');img.src=p.url;img.alt='Фото minis';img.loading='lazy';if(mode==='hero'){el.append(img);continue}const f=document.createElement('figure'),b=document.createElement('button'),c=document.createElement('figcaption'),a=document.createElement('a');b.setAttribute('aria-label','Открыть фото');b.append(img);b.onclick=()=>{d.querySelector('img').src=p.url;d.showModal()};a.href=p.post;a.target='_blank';a.rel='noopener';a.textContent=(p.channel==='minissslife'?'Лайф':'Основной')+' · '+p.date.slice(0,10);c.append(a);f.append(b,c);el.append(f)}}}document.querySelectorAll('[data-channel]').forEach(b=>b.onclick=()=>{channel=b.dataset.channel;document.querySelectorAll('[data-channel]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});
async function loadPhotos() {
  const embedded = document.getElementById('photo-list');
  if (embedded) return JSON.parse(embedded.textContent);
  const response = await fetch('photos.json', {cache: 'no-store'});
  if (!response.ok) throw new Error('Photo list unavailable');
  return response.json();
}

if (feeds.length) {
  loadPhotos().then(list => {
    photos = list;
    render();
  }).catch(() => {
    for (const feed of feeds) {
      if (feed.dataset.feed !== 'hero') feed.textContent = 'Не удалось загрузить фотографии. Обнови страницу.';
    }
  });
}
