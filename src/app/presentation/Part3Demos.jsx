'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

function makeRenderer(mount) {
  const w = () => mount.clientWidth || 320
  const h = () => mount.clientHeight || 240
  const visible = () => !dead && mount.clientWidth > 10 && mount.clientHeight > 10;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w(), h(), false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  mount.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, w() / h(), 0.1, 100)
  camera.position.set(0, 0.3, 4.6)
  scene.add(new THREE.AmbientLight(0xffffff, 1.0))
  const d = new THREE.DirectionalLight(0xffffff, 1.2); d.position.set(3,3,4); scene.add(d)
  const resize = () => { renderer.setSize(w(), h(), false); camera.aspect = w()/h(); camera.updateProjectionMatrix() }
  window.addEventListener('resize', resize)
  return { renderer, scene, camera, resize, w, h, cleanup: () => { window.removeEventListener('resize', resize); try{mount.removeChild(renderer.domElement)}catch{} renderer.dispose() } }
}

function latLonToVec3(lat, lon, r){
  const phi = THREE.MathUtils.degToRad(90-lat)
  const theta = THREE.MathUtils.degToRad(lon+180)
  return new THREE.Vector3(-r*Math.sin(phi)*Math.cos(theta), r*Math.cos(phi), r*Math.sin(phi)*Math.sin(theta))
}

export function LatLonDemo() {
  const mountRef = useRef(null)
  const [info, setInfo] = useState('lat 48.8566, lon 2.3522')
  useEffect(() => {
    let dead=false, raf=0
    const mount = mountRef.current; if(!mount) return
    const {renderer,scene,camera,cleanup,w,h} = makeRenderer(mount)
    camera.position.set(0.3,0.4,4.8)

    const globe = new THREE.Mesh(new THREE.SphereGeometry(1.35,32,32), new THREE.MeshBasicMaterial({color:'#5aaed0', wireframe:true, transparent:true, opacity:0.7}))
    scene.add(globe)
    const solid = new THREE.Mesh(new THREE.SphereGeometry(1.33,48,48), new THREE.MeshStandardMaterial({color:'#d9eef8', roughness:0.85, metalness:0.05}))
    scene.add(solid)

    const axisMat = (c)=> new THREE.LineBasicMaterial({color:c, transparent:true, opacity:0.8})
    const mkAxis = (v,c)=>{ const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), v]); scene.add(new THREE.Line(g,axisMat(c))) }
    mkAxis(new THREE.Vector3(2,0,0),0xff8a7a)
    mkAxis(new THREE.Vector3(0,2,0),0x67c516)
    mkAxis(new THREE.Vector3(0,0,2),0x19a7e8)

    const ring = (pts,c)=>{ const g=new THREE.BufferGeometry().setFromPoints(pts); scene.add(new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:c,transparent:true,opacity:0.45}))) }
    const eq=[]; const mer=[]; for(let i=0;i<=96;i++){ const a=i/96*Math.PI*2; eq.push(new THREE.Vector3(Math.cos(a)*1.36,0,Math.sin(a)*1.36)); mer.push(new THREE.Vector3(0,Math.cos(a)*1.36,Math.sin(a)*1.36)); }
    ring(eq,0x8ec9e8); ring(mer,0x8ec9e8)

    const pointGeo = new THREE.SphereGeometry(0.075,16,16)
    const point = new THREE.Mesh(pointGeo,new THREE.MeshBasicMaterial({color:0xff4b4b}))
    scene.add(point)
    let lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(0,1,0)])
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({color:0xff6a5f}))
    scene.add(line)

    const points = [
      {lat:48.8566, lon:2.3522, name:'Paris'},
      {lat:35.6895, lon:139.6917, name:'Tokyo'},
      {lat:-33.8688, lon:151.2093, name:'Sydney'},
      {lat:40.7128, lon:-74.0060, name:'New York'},
    ]

    const start=performance.now()
    const tick=(now)=>{
      if(dead) return
      if (mount.offsetParent === null) { raf=requestAnimationFrame(tick); return }
      const t=(now-start)/1000
      const idx = Math.floor(t/2.2) % points.length
      const p = points[idx]
      const v = latLonToVec3(p.lat, p.lon, 1.36)
      point.position.copy(v)
      line.geometry.dispose()
      line.geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), v.clone()])
      const next = p.name + ': lat ' + p.lat + ', lon ' + p.lon
      setInfo((prev)=> (prev===next?prev:next))
      globe.rotation.y += 0.003
      solid.rotation.y += 0.003
      renderer.setSize(w(),h(),false); camera.aspect=w()/h(); camera.updateProjectionMatrix()
      renderer.render(scene,camera)
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
    return ()=>{ dead=true; cancelAnimationFrame(raf); pointGeo.dispose(); line.geometry.dispose(); cleanup() }
  }, [])
  return <div className="p2-demo"><div className="p2-demo-top"><span className="demo-pill">3D example</span><span className="demo-pill muted">{info}</span></div><div ref={mountRef} className="p2-demo-mount" /><p className="p2-demo-caption">A point moves to real lat/lon locations; its 3D vector is computed on the sphere.</p></div>
}

export function HaversineDemo() {
  const mountRef = useRef(null)
  const [info, setInfo] = useState('Distance: ...')
  useEffect(() => {
    let dead=false, raf=0
    const mount=mountRef.current; if(!mount) return
    const {renderer,scene,camera,cleanup,w,h}=makeRenderer(mount)
    camera.position.set(0.2,0.5,4.8)

    const base = new THREE.Mesh(new THREE.SphereGeometry(1.34,48,48), new THREE.MeshStandardMaterial({color:'#dff2fb', roughness:0.9, metalness:0.03}))
    scene.add(base)
    const wire = new THREE.Mesh(new THREE.SphereGeometry(1.355,24,24), new THREE.MeshBasicMaterial({color:'#9fd0e8', wireframe:true, transparent:true, opacity:0.25}))
    scene.add(wire)

    const guess = {lat:48.8566, lon:2.3522}
    const answer = {lat:41.9028, lon:12.4964}
    const g = latLonToVec3(guess.lat, guess.lon, 1.38)
    const a = latLonToVec3(answer.lat, answer.lon, 1.38)
    const dotGeo = new THREE.SphereGeometry(0.055,16,16)
    const gDot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({color:0x1cb0f6})); gDot.position.copy(g); scene.add(gDot)
    const aDot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({color:0x67c516})); aDot.position.copy(a); scene.add(aDot)

    function makeArc(start,end,height){
      const pts=[]
      for(let i=0;i<=80;i++){ const t=i/80; const p=start.clone().lerp(end,t).normalize().multiplyScalar(1.38 + Math.sin(Math.PI*t)*height); pts.push(p) }
      const curve = new THREE.CatmullRomCurve3(pts)
      return new THREE.TubeGeometry(curve, 90, 0.018, 8, false)
    }
    const arcGeo = makeArc(g.clone().normalize(), a.clone().normalize(), 0.35)
    const arcMat = new THREE.MeshBasicMaterial({color:0xffc800})
    const arc = new THREE.Mesh(arcGeo, arcMat)
    arc.scale.setScalar(0.001)
    scene.add(arc)

    const R=6371
    const toRad=(d)=>d*Math.PI/180
    const dLat=toRad(answer.lat-guess.lat)
    const dLon=toRad(answer.lon-guess.lon)
    const aa=Math.sin(dLat/2)**2 + Math.cos(toRad(guess.lat))*Math.cos(toRad(answer.lat))*Math.sin(dLon/2)**2
    const dist = 2*R*Math.asin(Math.sqrt(aa))

    const startT=performance.now()
    const tick=(now)=>{
      if(dead) return
      if (mount.offsetParent === null) { raf=requestAnimationFrame(tick); return }
      const t=((now-startT)%4200)/4200
      const sVal = t<0.2 ? 0.001 : t<0.75 ? (t-0.2)/0.55 : 1
      arc.scale.setScalar(Math.max(0.001,sVal))
      const next = 'Paris -> Rome: ' + Math.round(dist) + ' km'
      setInfo((prev)=> (prev===next?prev:next))
      // rotation stopped for clarity
      renderer.setSize(w(),h(),false); camera.aspect=w()/h(); camera.updateProjectionMatrix()
      renderer.render(scene,camera)
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
    return ()=>{ dead=true; cancelAnimationFrame(raf); dotGeo.dispose(); arcGeo.dispose(); arcMat.dispose(); cleanup() }
  }, [])
  return <div className="p2-demo"><div className="p2-demo-top"><span className="demo-pill">3D example</span><span className="demo-pill muted">{info}</span></div><div ref={mountRef} className="p2-demo-mount" /><p className="p2-demo-caption">Two points on the sphere connected by a great-circle arc; distance is computed with Haversine.</p></div>
}

export function RaycastDemo() {
  const mountRef = useRef(null)
  const [info, setInfo] = useState('Casting ray...')
  useEffect(() => {
    let dead=false, raf=0
    const mount=mountRef.current; if(!mount) return
    const {renderer,scene,camera,cleanup,w,h}=makeRenderer(mount)
    camera.position.set(-0.2,0.4,5.0)

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.3,48,48), new THREE.MeshStandardMaterial({color:'#dff2fb', roughness:0.85, metalness:0.05}))
    scene.add(sphere)
    const wire = new THREE.Mesh(new THREE.SphereGeometry(1.315,20,20), new THREE.MeshBasicMaterial({color:'#9fd0e8', wireframe:true, transparent:true, opacity:0.2}))
    scene.add(wire)

    const rayOrigin = new THREE.Vector3(-3.2,0.5,2.2)
    const target = latLonToVec3(20, 15, 1.3)
    const dir = target.clone().sub(rayOrigin).normalize()
    const raycaster = new THREE.Raycaster(rayOrigin, dir)
    const hits = raycaster.intersectObject(sphere)
    const hit = hits.length ? hits[0].point.clone() : target.clone()
    const hitLocal = hit.clone()
    const normal = hit.clone().normalize()

    let rayLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([rayOrigin, rayOrigin.clone()]), new THREE.LineBasicMaterial({color:0xf5c400}))
    scene.add(rayLine)
    const hitDot = new THREE.Mesh(new THREE.SphereGeometry(0.05,16,16), new THREE.MeshBasicMaterial({color:0xff6a5f}))
    hitDot.visible=false; scene.add(hitDot)
    let normalLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([hit, hit.clone().add(normal.clone().multiplyScalar(0.9))]), new THREE.LineBasicMaterial({color:0x67c516}))
    normalLine.visible=false; scene.add(normalLine)
    const normalTip = new THREE.Mesh(new THREE.SphereGeometry(0.04,12,12), new THREE.MeshBasicMaterial({color:0x67c516}))
    normalTip.visible=false; scene.add(normalTip)

    const pin = new THREE.Group()
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.7,10), new THREE.MeshStandardMaterial({color:0xffffff}))
    pole.position.y = 0.35
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.32,0.2,0.03), new THREE.MeshStandardMaterial({color:0xff6a5f}))
    flag.position.set(0.16,0.58,0)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05,12,12), new THREE.MeshStandardMaterial({color:0xffffff}))
    ball.position.y=0.72
    pin.add(pole); pin.add(flag); pin.add(ball)
    pin.position.copy(hit)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), normal.clone())
    pin.quaternion.copy(q)
    pin.visible=false
    scene.add(pin)

    const start=performance.now()
    const tick=(now)=>{
      if(dead) return
      if (mount.offsetParent === null) { raf=requestAnimationFrame(tick); return }
      const t=((now-start)%4200)/4200
      const p = Math.min(1, t/0.35)
      const cur = rayOrigin.clone().lerp(hit, p)
      rayLine.geometry.dispose(); rayLine.geometry = new THREE.BufferGeometry().setFromPoints([rayOrigin, cur])
      const showHit = t>0.35
      hitDot.position.copy(hit); hitDot.visible = showHit
      const showNormal = t>0.5
      normalLine.visible = showNormal; normalTip.visible = showNormal
      normalTip.position.copy(hit.clone().add(normal.clone().multiplyScalar(0.9)))
      pin.visible = t>0.65
      const next = !showHit ? 'Casting ray...' : (!showNormal ? 'Hit point found' : (t>0.65 ? 'Pin aligned to normal' : 'Surface normal'))
      setInfo((prev)=> (prev===next?prev:next))
      // rotation stopped for clarity
      pin.position.copy(hitLocal)
      const n2 = normal.clone()
      pin.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), n2)
      normalLine.geometry.dispose(); normalLine.geometry = new THREE.BufferGeometry().setFromPoints([pin.position.clone(), pin.position.clone().add(n2.clone().multiplyScalar(0.9))])
      normalTip.position.copy(pin.position.clone().add(n2.clone().multiplyScalar(0.9)))
      hitDot.position.copy(pin.position)
      renderer.setSize(w(),h(),false); camera.aspect=w()/h(); camera.updateProjectionMatrix()
      renderer.render(scene,camera)
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
    return ()=>{ dead=true; cancelAnimationFrame(raf); cleanup() }
  }, [])
  return <div className="p2-demo"><div className="p2-demo-top"><span className="demo-pill">3D example</span><span className="demo-pill muted">{info}</span></div><div ref={mountRef} className="p2-demo-mount" /><p className="p2-demo-caption">A ray hits the globe, then the pin is placed and aligned to the surface normal.</p></div>
}
