import * as THREE from 'three';

export function embers(scene){
  const positions=new Float32Array(12000*3);
  for(let i=2;i<positions.length;i+=3)positions[i]=THREE.MathUtils.seededRandom();
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const uniforms={progress:{value:0},aspect:{value:1},size:{value:1},time:{value:0}};
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms,
    vertexShader:`
      uniform float progress, aspect, size, time;
      varying float intensity;
      varying vec3 tint;
      void main(){
        float p=progress;
        float seed=position.z;
        float a=seed*493.9;
        float speed=fract(seed*71.);
        float z=fract(seed*13.);
        float rise=fract(z+time*.11+1.7*p);
        float launch=smoothstep(.22,.34,p);
        float side=sign(seed-.5);
        vec2 fire=vec2(side*(.68-.58*rise*rise)+.17*sin(a+rise*5.),.02+rise*.91-.26*speed);
        float r=(.1+speed*1.25)*(1.-smoothstep(.47,.68,p));
        float angle=a+2.*launch+smoothstep(.46,.68,p)*11.;
        vec2 orbit=r*vec2(cos(angle)/aspect,sin(angle))*(1.+z);
        vec2 pos=mix(fire,orbit,launch);
        float flame=step(.962,speed)*sin(rise*3.14159);
        intensity=mix(flame,mix(.12,.54,z),launch)*(1.-smoothstep(.51,.635,p));
        tint=mix(vec3(1.,.15,.018),vec3(1.,.91,.66),z*z);
        gl_PointSize=size*(1.7+z*2.6+2.*(1.-launch));
        gl_Position=vec4(pos,0.,1.);
      }`,
    fragmentShader:`
      varying float intensity;
      varying vec3 tint;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,intensity*(1.-smoothstep(.16,.5,d)));
      }`,
  });
  const dust=new THREE.Points(geometry,material);
  dust.frustumCulled=false;
  dust.renderOrder=4;
  scene.add(dust);
  return (progress,aspect,height,time)=>{
    dust.visible=progress<.635;
    uniforms.progress.value=progress;
    uniforms.aspect.value=aspect;
    uniforms.size.value=Math.max(.7,height/850);
    uniforms.time.value=time;
  };
}
