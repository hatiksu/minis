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
function Header({page}){
  const [open,setOpen]=useState(false);
  return <header><div className="bar"><Brand/><button className="menu" aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)}>Меню</button>
    <nav id="navigation" className={open?'open':''}>{pages.map(([key,label])=><a key={key} href={key+'.html'} aria-current={page===key?'page':undefined}>{label}</a>)}</nav></div></header>
}
function GalleryLink(){return <a className="pill" href="gallery.html">Смотреть альбомы <span>↗</span></a>}
function Albums({items,onOpen}){
  return <div className="grid">{items.map(post=><article key={post.post}>
    <button className="album" onClick={()=>onOpen(post)} aria-label={'Открыть альбом за '+day(post)+', '+channel(post)}>
      <img src={post.images[0]} alt="" loading="lazy"/>{post.images.length>1&&<span className="counter">{post.images.length} фото</span>}
    </button><div className="caption"><time dateTime={post.date}>{day(post)}</time><span>{channel(post)}</span></div>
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
function Socials(){
  return <section className="section first"><p className="kicker"><i/>minis online</p><h1>Мои <em>соцсети</em></h1>
    <div className="platforms">{socials.map(([name,label,url])=><a key={name} href={url} target="_blank" rel="noopener"><span>{name}</span><small>{label}</small><b>↗</b></a>)}</div></section>
}
function Viewer({post,onClose}){
  const dialog=useRef(null), touch=useRef(null);
  const [index,setIndex]=useState(0), [direction,setDirection]=useState(1);
  const count=post.images.length;
  function move(step){setDirection(step);setIndex(i=>(i+step+count)%count)}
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
    <div className="viewer-foot"><span aria-live="polite">{index+1} / {count}</span><a href={post.post} target="_blank" rel="noopener">Пост в Telegram ↗</a></div></div></dialog>
}
function App(){
  const page=document.body.dataset.page;
  const Page=({index:Home,gallery:Gallery,about:About,socials:Socials})[page]||Home;
  const [post,setPost]=useState(null);
  return <><Header page={page}/><main><Page onOpen={setPost}/></main><footer><Brand/></footer>{post&&<Viewer post={post} onClose={()=>setPost(null)}/>}</>
}
createRoot(document.querySelector('#app')).render(<App/>);
