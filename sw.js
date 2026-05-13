const CACHE='miaostagram-v1';
const ASSETS=['/','/index.html','/manifest.json','/icons/icon-192.png','/icons/icon-512.png'];

self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).catch(()=>caches.match('/index.html'))));});

let timer=null, catsData=[], notifHour=8;

function schedule(){
  if(timer)clearTimeout(timer);
  const now=new Date(), next=new Date();
  next.setHours(notifHour,0,0,0);
  if(next<=now)next.setDate(next.getDate()+1);
  timer=setTimeout(()=>{fireDaily();schedule();},next-now);
}

function fireDaily(){
  // notify all clients to generate posts
  self.clients.matchAll().then(clients=>{
    clients.forEach(c=>c.postMessage({type:'GENERATE_POSTS'}));
  });
  // send push notification
  const cat=catsData.find(c=>c.bday)||catsData[0];
  if(!cat)return;
  self.registration.showNotification(`${cat.emoji||'🐱'} 喵stagram 有新貼文了！`,{
    body:'今天的貓咪人生 posts 已經準備好，快來看看',
    icon:'/icons/icon-192.png',
    badge:'/icons/icon-192.png',
    tag:'daily-miao',
    renotify:true,
    vibrate:[200,100,200],
  });
}

self.addEventListener('message',e=>{
  if(e.data?.type==='SCHEDULE'){notifHour=e.data.hour||8;catsData=e.data.cats||[];schedule();}
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'));});
