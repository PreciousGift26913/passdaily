/* PASS Daily: network-first navigation; never cache account data or Bible responses. */
const CACHE="passdaily-offline-v1";
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.add("/offline.html"))));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("passdaily-offline-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 if(event.request.mode!=="navigate"||event.request.method!=="GET")return;
 event.respondWith(fetch(event.request).catch(()=>caches.match("/offline.html").then(r=>r||Response.error())));
});
self.addEventListener("push",event=>{
 if(!event.data)return;
 let payload;try{payload=event.data.json()}catch{return}
 if(payload?.data?.kind!=="passdaily-reminder")return;
 event.waitUntil(self.registration.showNotification("PASS Daily",{body:"A moment of encouragement is waiting in My Growth.",icon:"/icons/icon-192.png",badge:"/icons/icon-192.png",tag:"passdaily-reading-encouragement",data:{url:"/notifications"}}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();const url=new URL("/notifications",self.location.origin).href;
 event.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(async clients=>{for(const client of clients){if(client.url===url&&"focus" in client)return client.focus();}return self.clients.openWindow(url)}));
});
