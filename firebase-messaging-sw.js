/* Service worker dos avisos (notificacoes push) do Sabores Cumbuca.
   Fica na MESMA pasta do index.html. Nao usa o SDK do Firebase: o navegador entrega a mensagem
   do FCM direto aqui e este arquivo so mostra a notificacao e abre o site ao tocar nela. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try {
    const j = event.data ? event.data.json() : {};
    d = Object.assign({}, j.notification || {}, j.data || (j.titulo || j.title ? j : {}));
  } catch (e) {
    d = { corpo: event.data ? event.data.text() : "" };
  }
  const titulo = d.titulo || d.title || "Sabores Cumbuca";
  const opcoes = {
    body: d.corpo || d.body || "",
    tag: d.tag || undefined,
    renotify: !!d.tag,
    icon: d.icone || d.icon || undefined,
    badge: d.badge || undefined,
    vibrate: [200, 100, 200],
    data: { url: d.url || "./", tipo: d.tipo || "" }
  };
  event.waitUntil(self.registration.showNotification(titulo, opcoes));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const alvo = new URL((event.notification.data && event.notification.data.url) || "./", self.registration.scope).href;
  event.waitUntil((async () => {
    const abas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const aba of abas) {
      if (aba.url.split("#")[0].split("?")[0] === alvo.split("#")[0].split("?")[0] && "focus" in aba) return aba.focus();
    }
    for (const aba of abas) {
      if ("focus" in aba && "navigate" in aba) {
        try { await aba.navigate(alvo); } catch (e) {}
        return aba.focus();
      }
    }
    return self.clients.openWindow(alvo);
  })());
});
