// Parte do service worker que mostra os avisos da equipe. O vite.config.ts junta este arquivo ao principal.
self.addEventListener('push', (e) => {
  let aviso = {}
  try {
    aviso = e.data.json()
  } catch {
    // sem texto: mostra o aviso geral
  }
  const icone = (nome) => new URL(`icons/${nome}.png`, self.registration.scope).href
  e.waitUntil(self.registration.showNotification(aviso.titulo || 'Semear Sorrisos', {
    body: aviso.texto || 'Tem novidade no painel da equipe.',
    icon: icone('icon-192'),
    badge: icone('aviso'),
    lang: 'pt-BR',
    // um aviso por assunto: vários pedidos seguidos não enchem a tela, mas cada um toca
    tag: `semear-${aviso.titulo || 'geral'}`,
    renotify: true,
    data: { area: aviso.area || '' },
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const { area } = e.notification.data || {}
  const caminho = area ? `/admin?area=${area}` : '/admin'
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: 'window' }) // só as que este app controla
    if (abertas.length) {
      const janela = await abertas[0].focus()
      return janela.postMessage({ abrir: caminho })
    }
    return self.clients.openWindow(new URL(caminho.slice(1).replace('admin', 'admin/'), self.registration.scope).href)
  })())
})
