"use strict";
const PREFIX = "three-day-meal-checkin-";
const CACHE_NAME = PREFIX + "20261212a";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261212a",
  "./app.js?v=20261212a",
  "./views.js?v=20261212a",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable.png"
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>
    cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))
  ).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(k=>k.startsWith(PREFIX)&&k!==CACHE_NAME)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET"||!req.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    if(req.mode==="navigate"){
      const index=new URL("./index.html",self.registration.scope);
      try{
        const response=await fetch(req);
        if(response.ok){
          try{await cache.put(index,response.clone())}catch{}
        }
        return response;
      }catch{return cache.match(index)}
    }
    const hit=await cache.match(req);
    if(hit)return hit;
    const response=await fetch(req);
    if(response.ok){
      try{await cache.put(req,response.clone())}catch{}
    }
    return response;
  })());
});
