import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';

const {posts, cover, detail, portrait} = JSON.parse(document.querySelector('#journal').textContent);
const pages = [['index','Главная'],['gallery','Фотоальбомы'],['about','О minis'],['socials','Соцсети']];
const socials = [
  ['Telegram','Основной канал','https://t.me/minissschannel'],
  ['Telegram Life','Лайф-канал','https://t.me/minissslife'],
  ['TikTok','Короткие видео','https://www.tiktok.com/@minis.channel22'],
  ['YouTube','Видео','https://youtube.com/@minis.channelll'],
  ['Twitch','Стримы','https://www.twitch.tv/leafsey5']
];
const formatter = new Intl.DateTimeFormat('ru', {day:'numeric', month:'long', year:'numeric', timeZone:'Europe/Moscow'});
const day = post => formatter.format(new Date(post.date));
const channel = post => post.channel==='minissslife'?'Лайф':'Основной';
function Brand(){return <a className="brand" href="index.html">minis<span>.</span></a>}
function StreamLink(){
  const [live,setLive]=useState(false);
  useEffect(()=>{
    let active=true;
    async function check(){
      try {
        const response=await fetch('https://decapi.me/twitch/uptime/leafsey5',{cache:'no-store',signal:AbortSignal.timeout(10000)});
        const uptime=response.ok ? (await response.text()).trim() : '';
        if(active)setLive(/^\d+\s+(?:day|hour|minute|second)s?\b/i.test(uptime));
      } catch { if(active)setLive(false); }
    }
    check();
    const timer=setInterval(check,60000);
    return ()=>{active=false;clearInterval(timer)};
  },[]);
  return live && <a className="stream-link" href="https://www.twitch.tv/leafsey5" target="_blank" rel="noopener"><i/>Смотреть стрим</a>;
}
function Header({page}){
  const [open,setOpen]=useState(false);
  return <header><div className="bar"><div className="brand-group"><Brand/><StreamLink/></div><button className="menu" aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)}>Меню</button>
    <nav id="navigation" className={open?'open':''}>{pages.map(([key,label])=><a key={key} href={key+'.html'} aria-current={page===key?'page':undefined}>{label}</a>)}</nav></div></header>
}
function GalleryLink(){return <a className="pill" href="gallery.html">Смотреть альбомы <span>↗</span></a>}
function Albums({items,onOpen}){
  return <div className="grid">{items.map(post=><article key={post.post}>
    <button className="album" onClick={()=>onOpen(post)} aria-label={'Открыть альбом за '+day(post)+', '+channel(post)}>
      <img src={post.images[0]} alt="" loading="lazy"/>{post.images.length>1&&<span className="counter">{post.images.length} фото</span>}
    </button><div className="caption"><time dateTime={post.date}>{day(post)}</time><span>{channel(post)}</span></div>{post.caption && <p className="post-caption">{post.caption}</p>}
  </article>)}</div>
}
function Home({onOpen}){
  return <><section className="cover"><div className="intro"><p className="kicker"><i/>Личный фотодневник</p>
    <h1 className="masthead" aria-label="minis.">{[...'minis.'].map((letter,i)=><b key={i} style={{'--i':i}} aria-hidden="true">{letter}</b>)}</h1>
    <p className="lead">Привет, я Алёна!<br/>Здесь я делюсь фото с прогулок.</p><GalleryLink/></div>
    <div className="cover-art"><button className="cover-photo" aria-label="Открыть альбом с обложки" onClick={()=>onOpen(posts.find(p=>p.images.includes(cover))||posts[0])}><img src={cover} alt="Алёна на прогулке" fetchPriority="high"/></button>
    <div className="print"><img src={detail} alt="Цветы из фотодневника"/><small>из фотодневника</small></div></div></section>
    <section className="section"><div className="section-title"><h2>Последние <em>альбомы</em></h2><a href="gallery.html">Все фото ↗</a></div>
    <Albums items={posts.slice(0,3)} onOpen={onOpen}/></section></>
}
function Gallery({onOpen}){
  const [filter,setFilter]=useState('all');
  const items=posts.filter(p=>filter==='all'||p.channel===filter);
  return <section className="section first"><p className="kicker"><i/>Фотодневник</p><h1>Фото<em>альбомы</em></h1>
    <div className="filter" role="group" aria-label="Канал">{[['all','Все'],['minissschannel','Основной'],['minissslife','Лайф']].map(([key,label])=>
    <button key={key} aria-pressed={key===filter} onClick={()=>setFilter(key)}>{label}</button>)}</div>
    {items.length?<Albums key={filter} items={items} onOpen={onOpen}/>:<p>Пока нет альбомов.</p>}</section>
}
function About(){
  return <section className="bio"><div><img src={portrait} alt="Алёна на прогулке" fetchPriority="high"/></div><section>
    <p className="kicker"><i/>О minis</p><h1>Алёна<em>.</em></h1><p className="lead">Мне 17 лет. В сети я — minis.</p>
    <p>Здесь мои фотографии с прогулок и ссылки на каналы, где я выкладываю видео и веду стримы.</p><GalleryLink/></section></section>
}
const plane='M2 11 22 3l-4 18-6-5-3 3v-6l9-7-11 6z';
const marks={
  Telegram:plane,'Telegram Life':plane,
  TikTok:'M14 2h3c.4 3 2 4.7 5 5v3a9 9 0 0 1-5-1.6v8a6.5 6.5 0 1 1-7-6.5v3.4a3.1 3.1 0 1 0 4 3V2z',
  YouTube:'M22.8 7c-.3-1.5-1.3-2.4-2.8-2.6C16 4 8 4 4 4.4 2.5 4.6 1.5 5.5 1.2 7c-.6 3.2-.6 6.8 0 10 .3 1.5 1.3 2.4 2.8 2.6 4 .4 12 .4 16 0 1.5-.2 2.5-1.1 2.8-2.6.6-3.2.6-6.8 0-10z M10 8l7 4-7 4z',
  Twitch:'M3 2h19v13l-6 6h-5l-3 3v-3H3z M6 4v13h5v3l3-3h3l3-3V4z M10 6h2v6h-2z M15 6h2v6h-2z'
};
function SocialIcon({name}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="38" height="38" style={{flexShrink:0,padding:8,boxSizing:'border-box',borderRadius:12,background:name==='Telegram Life'?'#f5bdd1':'#f8e4ec',color:'#9d3056'}}><path fill="currentColor" fillRule="evenodd" d={marks[name]}/></svg>
}
function Socials(){
  return <section className="section first"><p className="kicker"><i/>minis online</p><h1>Мои <em>соцсети</em></h1>
    <div className="platforms">{socials.map(([name,label,url])=><a key={name} href={url} target="_blank" rel="noopener"><span style={{display:'inline-flex',alignItems:'center',gap:'clamp(8px,1.3vw,20px)'}}><SocialIcon name={name}/>{name}</span><small>{label}</small><b>↗</b></a>)}</div></section>
}
function sharedFrame(){
  const frame=new URL(location.href).searchParams.get('frame');
  return frame && posts.find(p=>p.images.includes(frame));
}
function Viewer({post,onClose}){
  const dialog=useRef(null), touch=useRef(null);
  const [index,setIndex]=useState(()=>Math.max(0,post.images.indexOf(new URL(location.href).searchParams.get('frame')))), [direction,setDirection]=useState(1);
  const count=post.images.length;
  const [feedback,setFeedback]=useState('');
  async function share(){
    const url=new URL('gallery.html',location.href);
    url.searchParams.set('frame',post.images[index]);
    try {
      if(navigator.share){await navigator.share({title:'minis · '+day(post),url:url.href});return}
      await navigator.clipboard.writeText(url.href);
      setFeedback('Ссылка скопирована');
    } catch(error){if(error.name!=='AbortError')setFeedback(url.href)}
  }
  function move(step){setFeedback('');setDirection(step);setIndex(i=>(i+step+count)%count)}
  useEffect(()=>{dialog.current.showModal()},[]);
  function swipe(e){
    if(!touch.current)return;
    const dx=e.changedTouches[0].clientX-touch.current.clientX, dy=e.changedTouches[0].clientY-touch.current.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);
    touch.current=null;
  }
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="album-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
    onKeyDown={e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}}>
    <div className="viewer"><div className="viewer-head"><div><div className="meta">{channel(post)} канал</div><h2 id="album-title">{day(post)}</h2></div>
    <button className="close" aria-label="Закрыть" onClick={()=>dialog.current.close()}>×</button></div>
    <div className="slide" onTouchStart={e=>{touch.current=e.touches[0]}} onTouchEnd={swipe}>
    <img key={index} style={{'--offset':direction*24+'px'}} src={post.images[index]} alt={'Фото '+(index+1)+' из альбома за '+day(post)}/>
    {count>1&&<><button className="prev" aria-label="Предыдущее фото" onClick={()=>move(-1)}>‹</button><button className="next" aria-label="Следующее фото" onClick={()=>move(1)}>›</button></>}</div>
    {post.caption && <p className="post-caption">{post.caption}</p>}
    <div className="viewer-foot"><button className="share" onClick={share}>Поделиться альбомом</button><span aria-live="polite">{index+1} / {count}</span><a href={post.post} target="_blank" rel="noopener">Пост в Telegram ↗</a></div>{feedback && <p role="status" className="share-result">{feedback}</p>}</div></dialog>
}
function App(){
  const page=document.body.dataset.page;
  const Page=({index:Home,gallery:Gallery,about:About,socials:Socials})[page]||Home;
  const [post,setPost]=useState(sharedFrame);
  return <><Header page={page}/><main><Page onOpen={setPost}/></main><footer><Brand/></footer>{post&&<Viewer post={post} onClose={()=>{setPost(null);const url=new URL(location.href);url.searchParams.delete('frame');history.replaceState(null,'',url)}}/>}</>
}
createRoot(document.querySelector('#app')).render(<App/>);
