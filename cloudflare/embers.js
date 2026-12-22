import * as THREE from 'three';

// Sample the title once. The same particles rise from the table, follow the
// accretion flow and settle into the lettering after crossing the horizon.
export function embers(scene){
  const mask=document.createElement('canvas');
  mask.width=840;
  mask.height=260;
  const ctx=mask.getContext('2d',{willReadFrequently:true});
  ctx.font='bold 165px Georgia,serif';
  ctx.textAlign='center';
  ctx.fillText('POKER',420,116);
  ctx.fillText('WIZARD',420,249);
  const pixels=ctx.getImageData(0,0,840,260).data;
  const positions=[];
  for(let y=0;y<260;y+=2){
    for(let x=0;x<840;x+=2){
      if(pixels[(y*840+x)*4+3]>128)positions.push((x-420)/420,(130-y)/420,THREE.MathUtils.seededRandom());
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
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
        vec2 target=position.xy*vec2(min(1.1,1.65/aspect),min(1.1*aspect,1.65));
        float rise=fract(z+time*.11+1.7*p);
        float launch=smoothstep(.22,.34,p);
        float side=sign(seed-.5);
        vec2 fire=vec2(side*(.68-.58*rise*rise)+.17*sin(a+rise*5.),.02+rise*.91-.26*speed);
        float r=(.1+speed*1.25)*(1.-smoothstep(.47,.68,p));
        float angle=a+2.*launch+smoothstep(.46,.68,p)*11.;
        vec2 orbit=r*vec2(cos(angle)/aspect,sin(angle))*(1.+z);
        vec2 pos=mix(fire,orbit,launch);
        float form=smoothstep(.72,.814,p-.034*z);
        if(p>.69){
          float ray=a+form*1.2;
          pos=mix(vec2(cos(ray)/aspect,sin(ray))*(.08+speed*1.9),target,form);
        }
        float burn=smoothstep(.895,.97,p);
        pos+=burn*vec2(cos(a),sin(a))*(.12+speed);
        float flame=step(.962,speed)*sin(rise*3.14159);
        intensity=mix(flame,mix(.12,.54,z),launch)*(1.-smoothstep(.51,.635,p));
        intensity+=smoothstep(.69,.766,p)*(.74+.66*speed)*(1.-burn);
        tint=mix(vec3(1.,.15,.018),vec3(1.,.91,.66),z*z+.3*form);
        gl_PointSize=size*(1.7+z*2.6+2.*(1.-launch)+1.65*form);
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
    dust.visible=progress<.635||progress>.71;
    uniforms.progress.value=progress;
    uniforms.aspect.value=aspect;
    uniforms.size.value=Math.max(.7,height/850);
    uniforms.time.value=time;
  };
}
