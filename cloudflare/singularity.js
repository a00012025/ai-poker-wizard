export const fragment = `
varying vec2 vUv;
uniform float aspect;
uniform float phase;
uniform float opacity;

float seedAt(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float cloud(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f *= f * (3. - 2. * f);
  return mix(mix(seedAt(i), seedAt(i + vec2(1., 0.)), f.x),
             mix(seedAt(i + vec2(0., 1.)), seedAt(i + 1.), f.x), f.y);
}

// Upper tangent to two round lobes, joined to a flared stem.
float suitDistance(vec2 p) {
  p.x = abs(p.x);
  vec2 offset = p - vec2(.39, -.115);
  if (offset.y > 0.) offset.x = max(0., offset.x);
  float lobe = length(offset) - .45;
  float head = p.y < .195 ? lobe : dot(p - vec2(.716, .195), vec2(.725, .689));
  float t = clamp((-p.y - .26) / .54, 0., 1.);
  float stem = max(p.x - .076 - .26 * t*t*t, max(-.8 - p.y, p.y + .22));
  float join = max(.055 - abs(head - stem), 0.);
  return min(head, stem) - join * join / .22;
}

float stars(vec2 p) {
  vec2 c = floor(p);
  float density = seedAt(c);
  vec2 f = fract(p) - .18 - .64 * vec2(seedAt(c + 9.), seedAt(c - 13.));
  return smoothstep(.82, 1., density) * exp(-110. * dot(f, f));
}

// Sample a shearing flow in polar coordinates. The angular coordinate is
// periodic so the turbulent bands meet on both sides of the lens.
float streams(vec2 dir, float radius, float drift) {
  float spin = drift / (radius + .35);
  float a = dot(dir, vec2(cos(spin), sin(spin)));
  vec2 p = vec2(a * 4., radius * 18.);
  float warp = cloud(p * .4 + drift);
  p.y += warp * 1.45;
  float turbulence = .58 * cloud(p) + .29 * cloud(p * 2.4) + .13 * cloud(p * 5.3);
  float filament = sin(23. * p.y + 5. * turbulence);
  return (.23 + 3.8 * turbulence * turbulence) * (1. + .16 * filament);
}

void main() {
  float plunge = smoothstep(.51, 1., phase);
  float scale = (3.72 - 1.18 * phase) * (1. - plunge);
  vec2 p = (vUv - .5) * vec2(aspect, 1.) * (scale / min(aspect, 1.));
  float d = suitDistance(p);
  if (d < -.005 || phase >= .966) {
    gl_FragColor = vec4(0., 0., 0., opacity);
    return;
  }

  float r = length(p);
  vec2 dir = p / max(.001, r);
  float drift = 3. * phase + plunge;
  vec2 sky = p - .81 * dir / max(.5, r);
  float starlight = stars(sky * 29.) + .6 * stars(sky * 64. + 11.);
  float haze = cloud(sky * 2.) * cloud(sky * 6. + drift * .06);

  // The rear, lensed image of the disc folds above and below the shadow.
  vec2 q = mat2(.996, -.089, .089, .996) * p;
  vec2 lens = vec2(q.x, q.y * (1.15 - .18 * smoothstep(-.3, .3, q.y)));
  float u = length(lens) - 1.02;
  float arc = streams(dir, u + 1.2, drift);
  float light = .97 + .46 * dir.y - .37 * dir.x;
  float halo = 1.34 * arc * exp(-abs(u) * 10.)
             + 2.7 * exp(-abs(u + .035) * 97.)
             + .46 * exp(-abs(u) * 2.6);
  halo *= light;

  // Grazing projection of the near disc, hotter on the approaching side.
  vec2 disk = vec2(q.x, (q.y + .08) * 6.);
  float radius = length(disk);
  float flow = streams(disk / max(radius, .01), radius, drift * 2.8);
  float inner = smoothstep(.8, 1.24, radius);
  float belt = inner * (2.8 * flow + .68) * exp(-.82 * max(radius - 1.1, 0.));
  belt += 1.8 * exp(-32. * abs(q.y + .08) - .46 * abs(q.x));
  belt *= (1.15 - .43 * dir.x) * (1. - .64 * smoothstep(.0, .48, q.y));

  float rim = 3.3 * exp(-118. * abs(d)) + .93 * exp(-12. * abs(d));
  float heat = halo + belt + rim + .23 * haze;
  vec3 color = 1. - exp(-heat * vec3(1.19, .28, .105));
  color += vec3(.04, .32, .55) * smoothstep(2., 7., heat);
  color += vec3(1., .91, .78) * starlight * .86;
  color *= smoothstep(-.004, .004, d) * (1. - smoothstep(.92, .966, phase));
  gl_FragColor = vec4(color, opacity);
}
`;
