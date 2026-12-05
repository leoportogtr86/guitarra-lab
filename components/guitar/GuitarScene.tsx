'use client';
import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createGuitar} from '@/lib/guitar/model';
import type {ModelId} from '@/lib/guitar/content';
export type CameraCommand={type:'front'|'back'|'side'|'reset'|'focus'|'in'|'out';tick:number};
type Props={model:ModelId;explosion:number;separated:string[];selected:string|null;onSelect:(id:string)=>void;command:CameraCommand;autoRotate:boolean;chooser?:boolean};
export default function GuitarScene(props:Props){
 const host=useRef<HTMLDivElement>(null),latest=useRef(props);latest.current=props;const [error,setError]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{const el=host.current;if(!el)return;setReady(false);setError(false);let renderer:T.WebGLRenderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{setError(true);return;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0x141616,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;el.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Modelo 3D interativo da guitarra. Use a lista de peças e os controles para explorar também pelo teclado.');
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,100);camera.position.set(0,0,13);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=2.8;controls.maxDistance=27;controls.enablePan=true;controls.autoRotateSpeed=.7;controls.rotateSpeed=.65;controls.zoomSpeed=.8;
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();scene.add(new T.AmbientLight(0xffffff,.28));const key=new T.DirectionalLight(0xfff4e4,2.4);key.position.set(-3,6,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:30});key.shadow.bias=-.0005;key.shadow.normalBias=.02;scene.add(key);const rim=new T.DirectionalLight(0xe1f1ff,1.4);rim.position.set(5,-1,4);scene.add(rim);
 const assembly=createGuitar(props.model),pivot=new T.Group();pivot.rotation.set(.13,-.16,-.92);pivot.add(assembly.root);scene.add(pivot);const shadowGeo=new T.PlaneGeometry(40,40),shadowMat=new T.ShadowMaterial({opacity:.16}),shadowPlane=new T.Mesh(shadowGeo,shadowMat);shadowPlane.position.z=-1.3;shadowPlane.receiveShadow=true;scene.add(shadowPlane);
 const helper=new T.Box3Helper(new T.Box3(),0xdbff73);(helper.material as T.LineBasicMaterial).transparent=true;(helper.material as T.LineBasicMaterial).opacity=.35;helper.visible=false;scene.add(helper);
 let goalPos:T.Vector3|null=null,goalTarget:T.Vector3|null=null,lastCommand=-1,raf=0,prev=performance.now();const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);pivot.rotation.z=camera.aspect<.85?-.27:-.92;if(lastCommand<0)camera.position.z=camera.aspect<.85?15.5:12.8;};const observer=new ResizeObserver(resize);observer.observe(el);resize();
 const ray=new T.Raycaster(),pointer=new T.Vector2();let down=[0,0];function hit(e:PointerEvent){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObject(assembly.root,true)[0]?.object.userData.part as string|undefined;}
 const pointerDown=(e:PointerEvent)=>{down=[e.clientX,e.clientY];goalPos=null;goalTarget=null;};const pointerUp=(e:PointerEvent)=>{if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<5&&!latest.current.chooser){const id=hit(e);if(id)latest.current.onSelect(id);}};const pointerMove=(e:PointerEvent)=>{renderer.domElement.style.cursor=!latest.current.chooser&&hit(e)?'pointer':'grab';};renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointerup',pointerUp);renderer.domElement.addEventListener('pointermove',pointerMove);
 const lost=(e:Event)=>{e.preventDefault();setError(true);};renderer.domElement.addEventListener('webglcontextlost',lost);
 const frame=(now:number)=>{raf=requestAnimationFrame(frame);if(document.hidden)return;const dt=Math.min((now-prev)/1000,.1);prev=now;const v=latest.current,alpha=reduce?1:1-Math.exp(-7*dt);const all=v.separated.includes('all');for(const [id,g] of assembly.parts){const a=Math.max(v.explosion/100,all||v.separated.includes(id)?1:0),offset=assembly.offsets.get(id)!;g.position.lerp(offset.clone().multiplyScalar(a).add(g.userData.basePosition??new T.Vector3()),alpha);}
 if(v.command.tick!==lastCommand){lastCommand=v.command.tick;const type=v.command.type;goalTarget=new T.Vector3();const distance=camera.aspect<.85?15.5:12.8;
 if(type==='front'||type==='reset'){goalPos=new T.Vector3(0,0,distance);}
 if(type==='back')goalPos=new T.Vector3(0,0,-distance);
 if(type==='side')goalPos=new T.Vector3(distance,0,2);
 if(type==='in'||type==='out'){goalTarget=controls.target.clone();goalPos=camera.position.clone().sub(controls.target).multiplyScalar(type==='in'?.78:1.25).clampLength(2.8,27).add(controls.target);}
 if(type==='focus'&&v.selected){const g=assembly.parts.get(v.selected);if(g){const bounds=new T.Box3().setFromObject(g),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());goalTarget=center;goalPos=center.clone().add(camera.position.clone().sub(controls.target).normalize().multiplyScalar(Math.max(3,Math.min(15,size.length()*2.3))));}}
 }
 if(goalPos){camera.position.lerp(goalPos,alpha);if(camera.position.distanceTo(goalPos)<.015)goalPos=null;}if(goalTarget){controls.target.lerp(goalTarget,alpha);if(controls.target.distanceTo(goalTarget)<.015)goalTarget=null;}
 controls.autoRotate=v.autoRotate&&!reduce;controls.update();const selected=v.selected&&assembly.parts.get(v.selected);helper.visible=false;if(selected)helper.box.setFromObject(selected);renderer.render(scene,camera);
 };raf=requestAnimationFrame(frame);setReady(true);
 return()=>{cancelAnimationFrame(raf);observer.disconnect();controls.dispose();assembly.dispose();shadowGeo.dispose();shadowMat.dispose();env.dispose();helper.geometry.dispose();(helper.material as T.Material).dispose();renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointerup',pointerUp);renderer.domElement.removeEventListener('pointermove',pointerMove);renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.dispose();renderer.domElement.remove();};
 },[props.model]);
 return <div className="scene-host" ref={host}>{!ready&&!error?<div className="scene-message"><span className="loader"/>Preparando sua guitarra…</div>:null}{error?<div className="scene-message"><strong>O 3D precisa de WebGL.</strong><p>Ative a aceleração gráfica ou abra em outro navegador. Os tutoriais continuam disponíveis na lista de peças.</p><button onClick={()=>window.location.reload()}>Tentar novamente</button></div>:null}</div>;
}
