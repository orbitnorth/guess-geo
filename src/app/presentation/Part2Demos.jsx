'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export function TextureRevealDemo() {
  const mountRef = useRef(null)
  const [phase, setPhase] = useState('Solid color')

  useEffect(() => {
    let dead = false
    let frameId = 0
    const mount = mountRef.current
    if (!mount) return

    const w = () => mount.clientWidth || 320
    const h = () => mount.clientHeight || 240

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w(), h(), false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, w() / h(), 0.1, 100)
    camera.position.set(0, 0, 5.6)

    scene.add(new THREE.AmbientLight(0xffffff, 1.15))
    const dir = new THREE.DirectionalLight(0xffffff, 1.25)
    dir.position.set(3, 2, 4)
    scene.add(dir)

    const geometry = new THREE.SphereGeometry(1.25, 64, 64)
    const solidMat = new THREE.MeshStandardMaterial({ color: '#8a9aa6', roughness: 0.95, metalness: 0.03 })
    const solid = new THREE.Mesh(geometry, solidMat)
    scene.add(solid)

    const texMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, metalness: 0.05, transparent: true, opacity: 0 })
    const textured = new THREE.Mesh(geometry, texMat)
    textured.scale.setScalar(1.001)
    scene.add(textured)

    const loader = new THREE.TextureLoader()
    loader.load('/textures/earth-day.jpg', (tex) => {
      if (dead) { tex.dispose(); return }
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy?.() || 1
      texMat.map = tex
      texMat.needsUpdate = true
    })

    const start = performance.now()
    const cycle = 7000
    let prevNow = null
    let lastW = 0
    let lastH = 0
    const animate = (now) => {
      if (dead) return
      if (mount.offsetParent === null) { prevNow = null; frameId = requestAnimationFrame(animate); return }
      const deltaSec = prevNow === null ? 0 : Math.min(0.1, (now - prevNow) / 1000)
      prevNow = now
      const t = ((now - start) % cycle) / cycle
      let prog = 0
      let label = 'Solid color'
      if (t < 0.18) { prog = 0; label = 'Solid color' }
      else if (t < 0.68) { prog = (t - 0.18) / 0.5; label = 'Texture reveal' }
      else { prog = 1; label = 'Textured globe' }
      texMat.opacity = prog
      setPhase((prev) => (prev === label ? prev : label))
      solid.rotation.y += 0.3 * deltaSec
      textured.rotation.y += 0.3 * deltaSec
      solid.rotation.x = 0.18
      textured.rotation.x = 0.18
      const cw = w()
      const ch = h()
      if (cw !== lastW || ch !== lastH) {
        lastW = cw
        lastH = ch
        renderer.setSize(cw, ch, false)
        camera.aspect = cw / ch
        camera.updateProjectionMatrix()
      }
      renderer.render(scene, camera)
      frameId = requestAnimationFrame(animate)
    }
    frameId = requestAnimationFrame(animate)

    const onResize = () => { renderer.setSize(w(), h(), false); camera.aspect = w() / h(); camera.updateProjectionMatrix() }
    window.addEventListener('resize', onResize)

    return () => {
      dead = true
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
      try { mount.removeChild(renderer.domElement) } catch (err) { console.warn('[TextureRevealDemo] canvas detach failed:', err) }
      geometry.dispose()
      solidMat.dispose()
      texMat.dispose()
      if (texMat.map) texMat.map.dispose()
      renderer.dispose()
      renderer.forceContextLoss?.()
    }
  }, [])

  return (
    <div className="p2-demo">
      <div className="p2-demo-top">
        <span className="demo-pill">Texture demo</span>
        <span className="demo-pill muted">{phase}</span>
      </div>
      <div ref={mountRef} className="p2-demo-mount" />
      <p className="p2-demo-caption">Solid base material &rarr; Earth texture applied progressively.</p>
    </div>
  )
}

export function LightingDemo() {
  const mountRef = useRef(null)
  const [mode, setMode] = useState('Key light only')

  useEffect(() => {
    let dead = false
    let frameId = 0
    const mount = mountRef.current
    if (!mount) return
    const w = () => mount.clientWidth || 320
    const h = () => mount.clientHeight || 240

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w(), h(), false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, w() / h(), 0.1, 100)
    camera.position.set(0, 0, 5.6)

    const ambient = new THREE.AmbientLight(0xffffff, 0.18)
    scene.add(ambient)

    const key = new THREE.DirectionalLight(0xfff1d6, 2.2)
    key.position.set(-4, 2.5, 4)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0x9ed8ff, 0.9)
    fill.position.set(4, 0.5, 3)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0xc7b2ff, 1.4)
    rim.position.set(3, 2.5, -4)
    scene.add(rim)

    const markerGeo = new THREE.SphereGeometry(0.08, 16, 16)
    const markerMats = []
    const mk = (color) => {
      const markerMat = new THREE.MeshBasicMaterial({ color })
      markerMats.push(markerMat)
      const m = new THREE.Mesh(markerGeo, markerMat)
      scene.add(m)
      return m
    }
    const keyM = mk(0xffcc66); const fillM = mk(0x7fd3ff); const rimM = mk(0xb99cff)
    keyM.position.copy(key.position).multiplyScalar(0.42)
    fillM.position.copy(fill.position).multiplyScalar(0.42)
    rimM.position.copy(rim.position).multiplyScalar(0.42)

    const loader = new THREE.TextureLoader()
    const mat = new THREE.MeshStandardMaterial({ color: '#d8eef8', roughness: 0.75, metalness: 0.05 })
    const globe = new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 64), mat)
    scene.add(globe)
    loader.load('/textures/earth-day.jpg', (tex) => { if (dead) { tex.dispose(); return } tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy?.() || 1; mat.map = tex; mat.color.set('#ffffff'); mat.needsUpdate = true })
    // no normal map file in public/textures; keep default shading

    const start = performance.now()
    const cycle = 6400
    let prevNow = null
    let lastW = 0
    let lastH = 0
    const animate = (now) => {
      if (dead) return
      if (mount.offsetParent === null) { prevNow = null; frameId = requestAnimationFrame(animate); return }
      const deltaSec = prevNow === null ? 0 : Math.min(0.1, (now - prevNow) / 1000)
      prevNow = now
      const t = ((now - start) % cycle) / cycle
      let label = 'Key light only'
      if (t < 0.25) { key.intensity = 2.2; fill.intensity = 0; rim.intensity = 0; label = 'Key light only' }
      else if (t < 0.5) { key.intensity = 2.0; fill.intensity = 0.9; rim.intensity = 0; label = 'Key + Fill' }
      else if (t < 0.75) { key.intensity = 1.8; fill.intensity = 0.8; rim.intensity = 1.5; label = 'Key + Fill + Rim' }
      else { key.intensity = 0.2; fill.intensity = 0.1; rim.intensity = 1.8; label = 'Rim emphasis' }
      keyM.visible = key.intensity > 0.05
      fillM.visible = fill.intensity > 0.05
      rimM.visible = rim.intensity > 0.05
      setMode((prev) => (prev === label ? prev : label))
      globe.rotation.y += 0.24 * deltaSec
      globe.rotation.x = 0.18
      const cw = w()
      const ch = h()
      if (cw !== lastW || ch !== lastH) {
        lastW = cw
        lastH = ch
        renderer.setSize(cw, ch, false)
        camera.aspect = cw / ch
        camera.updateProjectionMatrix()
      }
      renderer.render(scene, camera)
      frameId = requestAnimationFrame(animate)
    }
    frameId = requestAnimationFrame(animate)

    const onResize = () => { renderer.setSize(w(), h(), false); camera.aspect = w() / h(); camera.updateProjectionMatrix() }
    window.addEventListener('resize', onResize)
    return () => {
      dead = true
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
      try { mount.removeChild(renderer.domElement) } catch (err) { console.warn('[LightingDemo] canvas detach failed:', err) }
      globe.geometry.dispose()
      markerGeo.dispose()
      markerMats.forEach((m) => m.dispose())
      mat.dispose()
      if (mat.map) mat.map.dispose()
      renderer.dispose()
      renderer.forceContextLoss?.()
    }
  }, [])

  return (
    <div className="p2-demo">
      <div className="p2-demo-top">
        <span className="demo-pill">Three.js lights</span>
        <span className="demo-pill muted">{mode}</span>
      </div>
      <div ref={mountRef} className="p2-demo-mount" />
      <div className="p2-legend"><span><i style={{background:'#ffcc66'}} />Key</span><span><i style={{background:'#7fd3ff'}} />Fill</span><span><i style={{background:'#b99cff'}} />Rim</span></div>
    </div>
  )
}
