const pages = [
  ['index', 'Главная'], ['gallery', 'Фотоальбомы'], ['about', 'О minis'],
  ['videos', 'Видео'], ['socials', 'Соцсети']
];
const socials = [
  ['Telegram', 'Основной канал', 'https://t.me/minissschannel'],
  ['Telegram Life', 'Личный канал', 'https://t.me/minissslife'],
  ['TikTok', 'Короткие видео', 'https://www.tiktok.com/@minis.channel22'],
  ['YouTube', 'Видео', 'https://youtube.com/@minis.channelll'],
  ['Twitch', 'Прямые эфиры', 'https://www.twitch.tv/leafsey5']
];
const { posts, cover, detail, portrait } = JSON.parse(document.querySelector('#journal').textContent);
const page = document.body.dataset.page;
const channelName = channel => channel === 'minissslife' ? 'Лайф' : 'Основной';
const date = value => new Intl.DateTimeFormat('ru', {day:'numeric', month:'long', year:'numeric', timeZone:'Europe/Moscow'}).format(new Date(value));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const nav = pages.map(([url,label]) => `<a href="${url}.html" ${page===url?'aria-current="page"':''}>${label}</a>`).join('');
const image = (src,alt,priority=false) => `<img src="${esc(src)}" alt="${esc(alt)}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const coverPost = posts.find(p => p.images.includes(cover)) || posts[0];
const toGallery = '<a class="pill" href="gallery.html">Смотреть альбомы <span>↗</span></a>';

function albumCard(post) {
  const id = posts.indexOf(post);
  return `<article><button class="album" data-open="${id}" aria-label="Открыть альбом «${esc(post.title)}», ${date(post.date)}">
    ${image(post.images[0],post.title)}<span class="counter">${post.images.length} фото</span></button>
    <div class="meta">${channelName(post.channel)} · ${date(post.date)}</div>
    <h3><button data-open="${id}">${esc(post.title)} <span>↗</span></button></h3></article>`;
}
function socialList(items) {
  return `<div class="platforms">${items.map(([name,label,url]) => `<a href="${url}" target="_blank" rel="noopener"><span>${name}</span><small>${label}</small><b>↗</b></a>`).join('')}</div>`;
}
function home() {
  return `<section class="cover">
    <div class="intro"><p class="kicker"><i></i> Личный фотодневник</p><h1>minis<span>.</span></h1>
    <p class="lead">Прогулки, люди<br>и жизнь в кадре.</p>${toGallery}</div>
    <div class="cover-art"><a class="cover-photo" href="${esc(coverPost.post)}" target="_blank" rel="noopener" aria-label="Открыть пост в Telegram">${image(cover,'Уличный портрет minis',true)}</a>
    <div class="print">${image(detail,'Деталь из фотодневника')}<small>из фотодневника</small></div></div></section>
    <section class="section"><div class="section-title"><h2>Последние <em>альбомы</em></h2><a href="gallery.html">Все фото ↗</a></div>
    <div class="grid">${posts.slice(0,3).map(albumCard).join('')}</div></section>`;
}
function content() {
  switch(page) {
    case 'gallery': return `<section class="section first"><p class="kicker"><i></i> Фотодневник</p><h1>Фото<em>альбомы</em></h1>
      <div class="filter" aria-label="Канал">${[['all','Все'],['minissschannel','Основной'],['minissslife','Лайф']].map(([key,title],i)=>`<button data-channel="${key}" aria-pressed="${i===0}">${title}</button>`).join('')}</div>
      <div id="albums" class="grid">${posts.map(albumCard).join('')}</div></section>`;
    case 'about': return `<section class="bio"><div>${image(portrait,'Прогулка из фотодневника minis',true)}</div><section><p class="kicker"><i></i> О блоге</p><h1>О <em>minis</em></h1><p class="lead">Фото с прогулок, видео и стримы.</p><p>В дневнике собраны моменты из двух Telegram-каналов minis. Из каждого альбома можно перейти к оригинальному посту.</p>${toGallery}</section></section>`;
    case 'socials': return `<section class="section first"><p class="kicker"><i></i> minis online</p><h1>Мои <em>соцсети</em></h1>${socialList(socials)}</section>`;
    case 'videos': return `<section class="section first"><p class="kicker"><i></i> Смотреть minis</p><h1>Видео <em>и стримы</em></h1>${socialList(socials.slice(2))}</section>`;
    default: return home();
  }
}

document.querySelector('#app').innerHTML = `<header><div class="bar"><a class="brand" href="index.html">minis<span>.</span></a><button class="menu" aria-expanded="false" aria-controls="navigation">Меню</button><nav id="navigation">${nav}</nav></div></header>
<main>${content()}</main><footer><a class="brand" href="index.html">minis<span>.</span></a><a href="https://t.me/minissschannel">Telegram ↗</a></footer>
<dialog aria-labelledby="album-title"><div class="viewer"><div class="viewer-head"><div><div class="meta" id="album-date"></div><h2 id="album-title"></h2></div><button class="close" aria-label="Закрыть">×</button></div>
<div class="slide"><img alt=""><button class="prev" aria-label="Предыдущее фото">‹</button><button class="next" aria-label="Следующее фото">›</button></div>
<div class="viewer-foot"><span aria-live="polite"></span><a target="_blank" rel="noopener">Пост в Telegram ↗</a></div></div></dialog>`;

const menu = document.querySelector('.menu');
menu.onclick = () => menu.setAttribute('aria-expanded', String(document.querySelector('nav').classList.toggle('open')));
const dialog = document.querySelector('dialog');
let activePost, position;
function showSlide(offset) {
  const length = activePost.images.length;
  position = (position + offset + length) % length;
  const img = dialog.querySelector('.slide img');
  img.src = activePost.images[position];
  img.alt = activePost.title + ', фото ' + (position+1);
  dialog.querySelector('.viewer-foot span').textContent = (position+1)+' / '+length;
  for (const button of dialog.querySelectorAll('.slide button')) button.hidden = length===1;
}
document.addEventListener('click', event => {
  const opener = event.target.closest('[data-open]');
  if (opener) {
    activePost = posts[Number(opener.dataset.open)]; position = 0;
    dialog.querySelector('h2').textContent = activePost.title;
    dialog.querySelector('#album-date').textContent = channelName(activePost.channel)+' · '+date(activePost.date);
    dialog.querySelector('a').href = activePost.post;
    showSlide(0); dialog.showModal();
  }
  const filter = event.target.closest('[data-channel]');
  if (filter) {
    document.querySelectorAll('[data-channel]').forEach(b=>b.setAttribute('aria-pressed',String(b===filter)));
    const list = posts.filter(p=>filter.dataset.channel==='all'||p.channel===filter.dataset.channel);
    document.querySelector('#albums').innerHTML = list.map(albumCard).join('') || '<p>Пока нет альбомов.</p>';
  }
});
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = e => { if(e.target===dialog) dialog.close(); };
dialog.querySelector('.next').onclick = () => showSlide(1);
dialog.querySelector('.prev').onclick = () => showSlide(-1);
dialog.onkeydown = e => {
  if (['ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); showSlide(e.key==='ArrowRight'?1:-1); }
};
let startX, startY;
const slide=dialog.querySelector('.slide');
slide.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;};
slide.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-startX, dy=e.changedTouches[0].clientY-startY;
  if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) showSlide(dx<0?1:-1);
};
