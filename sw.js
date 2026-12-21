const APP_VERSION="55c0261835b61bf5"
const PRECACHE=[{"file":"LIZENZEN.txt","integrity":"sha256-POg4Iwc+CwAh4sruDviJHAfe+3XIQ58nTW0vI1fvdPI="},{"file":"art/nacht.webp","integrity":"sha256-cHqUulxbcdiS2dqJ0ZlEjIIxy8YAZMgqQ6egORTYfRU="},{"file":"art/schwarz.png","integrity":"sha256-3VzENdiZb7DcFMhYW7cQz4/h1UWU9rQ0kR1/XM9LVII="},{"file":"art/see.webp","integrity":"sha256-vi9U/LdHHyqq3/ij5Em+UDC7U8nuvQHUe/8yw2M7cAw="},{"file":"fonts/dm.woff2","integrity":"sha256-n+pgipR+ZwIMM8rZpv49YMVBGd+4z/h3aKgRehXtdUM="},{"file":"fonts/news.woff2","integrity":"sha256-YpgTIdmjzHphpzeScpBDcD/WES2obo7ISLtX8IhXh1c="},{"file":"icons/app-192.png","integrity":"sha256-p0aIbZl49+MFnLZoJDbitWOV7pxIejlYOSqOgF6XPg0="},{"file":"icons/app-512.png","integrity":"sha256-7a/GpASprTV+geu9CoVGnBCnUNtdkvkcC8CFjd6wMhY="},{"file":"icons/apple-touch-icon.png","integrity":"sha256-0ZOIyAsxV4DYDykwk/T4r901Yr/3dVvZR3ULLVWDjnQ="},{"file":"icons/favicon.png","integrity":"sha256-iavhz1wF6wXxc88yAltnIx4MN7/YzdeDZIhN26Hu1NU="},{"file":"icons/favicon.svg","integrity":"sha256-rMyEXqfqolUELx+jJQDH4kuR7LugG3U0THnao5YqN/Y="},{"file":"icons/maskable.png","integrity":"sha256-j1+eIJr1ygVvzkuzwSTKdfN5p7d38aFQxhQqsgGl5hk="},{"file":"index.html","integrity":"sha256-8JyWvOV9DqpAjoVA2J6vI4hDBXjSnOhgW/b3b9Uyd/o="},{"file":"manifest.webmanifest","integrity":"sha256-8iOueewVQ4yvH3PIGQAJPs2oI9kHa98W5osHK5Tn3Pg="},{"file":"weile-59878d36c958.js","integrity":"sha256-WYeNNslYCilZNDxl/w3ynGLOfJm6K0lI4OnK8Feh/Hg="},{"file":"weile-c46c68066f43.css","integrity":"sha256-xGxoBm9DNPhTE77iz9G52tM2K2i0RKErie4WH/cD0j8="}]
// The build supplies the version and the complete list of immutable inputs.
// Use an exact scope prefix so other project sites on this origin are safe.
const root = self.registration.scope
const prefix = 'weile-cache:' + root + ':'
const store = prefix + APP_VERSION
const files = PRECACHE.map((item) => new URL(item.file, root).href)
const indexURL = new URL('index.html', root).href
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(store)
      try {
        await cache.addAll(
          PRECACHE.map(
            ({ file, integrity }) =>
              new Request(new URL(file, root), {
                cache: 'reload',
                credentials: 'omit',
                integrity,
                redirect: 'error',
              }),
          ),
        )
      } catch (error) {
        await caches.delete(store)
        throw error
      }
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== store) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('message', (event) => {
  if (event.data === 'apply-update') event.waitUntil(self.skipWaiting())
  if (event.data === 'offline-status' && event.ports[0]) {
    const port = event.ports[0]
    event.waitUntil(
      (async () => {
        try {
          const cache = await caches.open(store)
          const have = new Set((await cache.keys()).map((item) => item.url))
          port.postMessage({ ready: files.every((file) => have.has(file)), version: APP_VERSION })
        } catch {
          port.postMessage({ ready: false })
        }
      })(),
    )
  }
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(root)) return
  const url = new URL(event.request.url)
  url.search = ''
  url.hash = ''
  const key = url.href === root ? indexURL : url.href
  if (!files.includes(key)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(store)
      const result = await cache.match(key)
      if (result) return result
      const network = await fetch(key, { cache: 'no-cache', credentials: 'omit' })
      if (network.ok) await cache.put(key, network.clone()).catch(() => {})
      return network
    })(),
  )
})
