import {initArcana} from "./arcana.js";
import {initCrystal} from "./crystal.js";
import {initOrbit} from "./training-orbit.js";
import {initPortals} from "./portals.js";
import {initCompass,initPreviews} from "./compass.js";
import * as THREE from 'three';
import {createFlight} from './card-flight.js';
import {fragment} from './singularity.js';
import {embers} from './embers.js';

const flight=document.querySelector('.flight');
const canvas=flight.querySelector('canvas');
const motion=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);

function cinema(context){
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true});
  const camera=new THREE.PerspectiveCamera(45,1,.1,80);
  camera.position.z=6;
  const scene=new THREE.Scene();
  const cards=createFlight(scene);
  const particles=embers(scene);
  const uniforms={aspect:{value:1},phase:{value:0},opacity:{value:0}};
  const horizon=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:fragment,
  }));
  // Render the disc before the opaque geometry so the cards can pass in front.
  const sky=new THREE.Scene();
  sky.add(horizon);
  renderer.autoClear=false;
  const started=performance.now();
  let frame=0,aspect=1,height=1;
  function draw(now){
    frame=0;
    if(!motion.matches||context.isContextLost())return;
    const box=flight.getBoundingClientRect();
    const progress=THREE.MathUtils.clamp(-box.top/Math.max(1,box.height-height),0,1);
    // Preserve the original camera speed through the plunge.
    const t=progress*.85;
    flight.style.setProperty('--fade',smooth(.01,.115,t));
    flight.style.setProperty('--night',smooth(.28,.43,t));
    flight.style.setProperty("--flare",smooth(.27,.292,t)*(1-smooth(.292,.34,t)));
    flight.classList.toggle('inside',t>.11);
    const open=smooth(.90,1,progress);
    flight.parentElement.style.setProperty("--opening",open);
    flight.parentElement.style.setProperty("--remaining",Math.max(0,box.bottom-height)+"px");
    flight.style.setProperty("--spark",smooth(.855,.90,progress)*(1-open));
    flight.classList.toggle("finished",progress>=.999);
    if(box.bottom<0||progress===1)return;
    const intro=Math.min((now-started)/1000,3.5);
    uniforms.phase.value=THREE.MathUtils.clamp((t-.43)/.31,0,1);
    uniforms.opacity.value=smooth(.38,.51,t);
    cards(t,aspect);
    particles(t,aspect,canvas.height,intro);
    renderer.clear();
    if(t>.38&&t<.75)renderer.render(sky,camera);
    renderer.render(scene,camera);
    if(intro<3.5&&t<.28)schedule();
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function resize(){
    if(!motion.matches||context.isContextLost()){
      flight.classList.remove("ready","inside","finished");
      flight.style.removeProperty('--fade');
      flight.style.removeProperty('--night');
      flight.style.removeProperty("--flare");
      return;
    }
    height=canvas.clientHeight;
    const width=canvas.clientWidth;
    aspect=width/height;
    camera.aspect=aspect;
    camera.updateProjectionMatrix();
    uniforms.aspect.value=aspect;
    const scale=Math.min(devicePixelRatio,1.7,Math.sqrt(1800000/(width*height)));
    renderer.setSize(Math.round(width*scale),Math.round(height*scale),false);
    const tools=document.getElementById('tools');
    const before=tools.getBoundingClientRect().top;
    flight.classList.add('ready');
    if(before<=1)scrollBy(0,tools.getBoundingClientRect().top-before);
    schedule();
  }
  canvas.addEventListener('webglcontextlost',resize);
  canvas.addEventListener('webglcontextrestored',resize);
  new ResizeObserver(resize).observe(canvas);
  motion.addEventListener('change',resize);
  addEventListener('scroll',schedule,{passive:true});
  resize();
}

function start(){
  if(!motion.matches)return;
  motion.removeEventListener('change',start);
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(context)cinema(context);
}
motion.addEventListener('change',start);
// Let the poster paint before allocating the GPU buffers.
requestAnimationFrame(()=>requestAnimationFrame(start));

initCompass();
initPreviews();
initArcana();
initCrystal();
initOrbit();
initPortals();
