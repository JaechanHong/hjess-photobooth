const V='linstant-v35',M='linstant-models';
const MB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODELS=[MB+'/vision_bundle.mjs',MB+'/wasm/vision_wasm_internal.js',MB+'/wasm/vision_wasm_internal.wasm',MB+'/wasm/vision_wasm_nosimd_internal.js',MB+'/wasm/vision_wasm_nosimd_internal.wasm','https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite','https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite','https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(Promise.all([caches.open(V).then(c=>c.addAll(['/','/manifest.webmanifest','/icon-192.png'])).catch(()=>{}),caches.open(M).then(c=>Promise.all(MODELS.map(u=>c.match(u).then(h=>h||fetch(u,{mode:'cors'}).then(x=>x.ok&&c.put(u,x)).catch(()=>{}))))).catch(()=>{})]))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==M).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin===location.origin&&/^\/api\/(upload|m|d|license|issue|cleanup)/.test(u.pathname))return;
  const stat=/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|storage\.googleapis\.com\/mediapipe/.test(u.host+u.pathname);
  if(stat){e.respondWith(caches.match(r,{ignoreVary:true}).then(h=>h||fetch(r).then(x=>{const c=x.clone();caches.open(V).then(k=>k.put(r,c));return x})));return}
  if(u.origin===location.origin){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(k=>k.put(r,c));return x}).catch(()=>caches.match(r).then(h=>h||caches.match('/'))))}
});
