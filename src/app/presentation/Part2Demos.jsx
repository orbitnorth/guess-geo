'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export function TextureRevealDemo() {
  const mountRef = useRef(null)
  const [phase, setPhase] = useState('Solid color')

  useEffect(() => {
    let dead = false
    let frameId = 0
    let renderer, geometry, material
    const mount = mountRef.current
    if (!mount) return

    const w = () => mount.clientWidth || 320
    const h = () => mount.clientHeight || 240

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w(), h(), false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, w() / h(), 0.1, 100)
    camera.position.set(0, 0, 4.2)

    scene.add(new THREE.AmbientLight(0xffffff, 1.1))
    const dir = new THREE.DirectionalLight(0xffffff, 1.2)
    dir.position.set(3, 2, 4)
    scene.add(dir)

    geometry = new THREE.SphereGeometry(1.25, 64, 64)
    const uniforms = {
      uMap: { value: null },
      uHasMap: { value: 0 },
      uProgress: { value: 0 },
      uBase: { value: new THREE.Color('#86cfee') },
    }
    material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main(){
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform float uProgress;
        uniform vec3 uBase;
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main(){
          vec3 N = normalize(vN);
          vec3 V = normalize(vV);
          float fres = pow(1.0 - max(dot(N,V),0.0), 3.0);
          vec3 lightDir = normalize(vec3(0.6,0.7,0.8));
          vec3 solidCol = uBase * (0.72 + 0.28 * max(dot(N, lightDir), 0.0));
          solidCol += vec3(0.55,0.85,1.0) * fres * 0.25;
          vec4 tex = texture2D(uMap, vUv);
          vec3 texCol = tex.rgb * (0.85 + 0.2 * max(dot(N, lightDir),0.0));
          float edge = 0.035;
          float p = clamp(uProgress, 0.0, 1.0);
          float mask = smoothstep(p + edge, p - edge, vUv.x);
          float useTex = mask * uHasMap;
          vec3 col = mix(solidCol, texCol, useTex);
          float scan = smoothstep(edge*2.0, 0.0, abs(vUv.x - p)) * uHasMap * step(0.001,p) * step(p,0.999);
          col += vec3(0.7,0.95,1.0) * scan * 0.35;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    const loader = new THREE.TextureLoader()
    loader.load('/globe-textures/earth-day.jpg', (tex) => {
      if (dead) return
      tex.colorSpace = THREE.SRGBColorSpace
      uniforms.uMap.value = tex
      uniforms.uHasMap.value = 1
    })

    const start = performance.now()
    const cycle = 7000
    const animate = (now) => {
      if (dead) return
      const t = ((now - start) % cycle) / cycle
      let prog = 0
      let label = 'Solid color'
      if (t < 0.18) { prog = 0; label = 'Solid color' }
      else if (t < 0.68) { prog = (t - 0.18) / 0.5; label = 'Texture reveal' }
      else { prog = 1; label = 'Textured globe' }
      setPhase((prev) => (prev === label ? prev : label))
      uniforms.uProgress.value = prog
      mesh.rotation.y += 0.005
      mesh.rotation.x = 0.18
      renderer.setSize(w(), h(), false)
      camera.aspect = w() / h()
      camera.updateProjectionMatrix()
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
      try { mount.removeChild(renderer.domElement) } catch {}
      geometry.dispose()
      material.dispose()
      if (uniforms.uMap.value) uniforms.uMap.value.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div className="p2-demo">
      <div className="p2-demo-top">
        <span className="demo-pill">Texture demo</span>
        <span className="demo-pill muted">{phase}</span>
      </div>
      <div ref={mountRef} className="p2-demo-mount" />
      <p className="p2-demo-caption">Solid base material &rarr; texture map reveal (albedo/day texture).</p>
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
    camera.position.set(0, 0, 4.2)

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
    const mk = (color) => { const m = new THREE.Mesh(markerGeo, new THREE.MeshBasicMaterial({ color })); scene.add(m); return m }
    const keyM = mk(0xffcc66); const fillM = mk(0x7fd3ff); const rimM = mk(0xb99cff)
    keyM.position.copy(key.position).multiplyScalar(0.42)
    fillM.position.copy(fill.position).multiplyScalar(0.42)
    rimM.position.copy(rim.position).multiplyScalar(0.42)

    const loader = new THREE.TextureLoader()
    const mat = new THREE.MeshStandardMaterial({ color: '#d8eef8', roughness: 0.75, metalness: 0.05 })
    const globe = new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 64), mat)
    scene.add(globe)
    loader.load('/globe-textures/earth-day.jpg', (tex) => { if (dead) return; tex.colorSpace = THREE.SRGBColorSpace; mat.map = tex; mat.color.set('#ffffff'); mat.needsUpdate = true })
    loader.load('/globe-textures/earth-normal.jpg', (tex) => { if (dead) return; mat.normalMap = tex; mat.normalScale = new THREE.Vector2(0.8, 0.8); mat.needsUpdate = true })

    const start = performance.now()
    const cycle = 6400
    const animate = (now) => {
      if (dead) return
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
      globe.rotation.y += 0.004
      globe.rotation.x = 0.18
      renderer.setSize(w(), h(), false)
      camera.aspect = w() / h()
      camera.updateProjectionMatrix()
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
      try { mount.removeChild(renderer.domElement) } catch {}
      globe.geometry.dispose(); markerGeo.dispose(); mat.dispose(); renderer.dispose()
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
