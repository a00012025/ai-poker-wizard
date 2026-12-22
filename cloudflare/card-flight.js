import * as THREE from 'three';

const tau = Math.PI * 2;
const {lerp, smoothstep} = THREE.MathUtils;

// Draw the foil, engraving and paper grain once, in card-local coordinates.
function print(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d',{willReadFrequently:true});
  pen.translate(width / 2, height / 2);
  const foil = pen.createLinearGradient(-160, -230, 160, 230);
  ['#a95c29', '#ffdd85', '#fff3bf', '#c17a29', '#ffdc80', '#805328']
    .forEach((color, i) => foil.addColorStop(i / 5, color));
  paint(pen, foil);
  pen.fillStyle = '#2d0d0040';
  for (let i = 1; i < width * height / 16; i++) {
    pen.fillRect(Math.sin(i * 7) * width / 2, Math.sin(i * 13) * height / 2, 1, 1);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshBasicMaterial({map});
}

function rose(c, radius, petals) {
  c.save();
  for (let i = 0; i < petals; i++) {
    c.rotate(tau / petals);
    c.beginPath();
    c.ellipse(0, radius * .42, radius * .19, radius * .58, 0, 0, tau);
    c.stroke();
  }
  c.restore();
}

function spade(c, size, fill) {
  c.save();
  c.scale(size, size);
  c.fillStyle = fill;
  c.fill(new Path2D('M0 -100 C-22 -64 -92 -25 -92 22 C-92 69 -40 83 -9 48 Q-12 82 -43 92 H43 Q12 82 9 48 C40 83 92 69 92 22 C92 -25 22 -64 0 -100'));
  c.restore();
}

function playingCard(rank) {
  return print(384, 544, (c, foil) => {
    const paper = c.createLinearGradient(-190, -270, 190, 270);
    paper.addColorStop(0, rank ? '#ffedbd' : '#501417');
    paper.addColorStop(.48, rank ? '#fffaf0' : '#160f18');
    paper.addColorStop(1, rank ? '#ceb386' : '#070812');
    c.fillStyle = paper;
    c.fillRect(-192, -272, 384, 544);
    c.strokeStyle = foil;
    for (const edge of [6, 14, 22]) {
      c.lineWidth = edge === 14 ? 6 : 2;
      c.beginPath();
      c.roundRect(-192 + edge, -272 + edge, 384 - edge * 2, 544 - edge * 2, 11);
      c.stroke();
    }
    if (!rank) {
      for (const y of [-171, 171]) {
        c.save();
        c.translate(0, y);
        rose(c, 74, 16);
        c.restore();
      }
      rose(c, 158, 32);
      spade(c, .75, foil);
      for (const x of [-116, 116]) {
        for (const y of [-201, 201]) {
          c.save();
          c.translate(x, y);
          rose(c, 41, 8);
          c.restore();
        }
      }
      return;
    }
    const ink = '#170e15';
    c.fillStyle = ink;
    c.font = 'bold 73px Georgia,serif';
    c.textAlign = 'center';
    for (let i = 0; i < 2; i++) {
      c.rotate(Math.PI);
      c.fillText(rank, -133, -183, 69);
      c.save();
      c.translate(-133, -141);
      spade(c, .28, ink);
      c.restore();
    }
    rose(c, 151, 36);
    spade(c, 1.2, ink);
    c.fillStyle = foil;
    if (rank === 'A') {
      c.fill(new Path2D('M0 -71 L9 -10 50 0 9 9 0 58 -9 9 -50 0 -9 -10Z'));
    } else if (rank !== '10') {
      c.fill(new Path2D('M-61 -21 L-28 0 0 -46 28 0 61 -21 44 28H-44Z M-44 34H44V42H-44Z'));
      c.fillStyle = '#a31614';
      c.fill(new Path2D('M0 -11 L10 5 0 20 -10 5Z'));
    }
  });
}

function chipFace(red) {
  return print(256, 256, (c, foil) => {
    c.fillStyle = red ? '#9b1812' : '#15111b';
    c.fillRect(-128, -128, 256, 256);
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12);
      c.fillStyle = i % 2 ? foil : '#ffedcf';
      c.fillRect(-14, 96, 28, 34);
    }
    c.strokeStyle = foil;
    c.lineWidth = 4;
    for (const radius of [68, 78, 91, 124]) {
      c.beginPath();
      c.arc(0, 0, radius, 0, tau);
      c.stroke();
    }
    spade(c, .55, foil);
  });
}

// The two flat caps of an extrusion share a material group by default.
// Separate them and mirror the back print so it reads upright when flipped.
function stock(chip) {
  const shape = new THREE.Shape();
  const h = chip ? .5 : 544 / 768;
  if (chip) shape.absarc(0, 0, .5, 0, tau);
  else {
    const r = .042;
    shape.moveTo(-.5 + r, -h);
    shape.lineTo(.5 - r, -h);
    shape.quadraticCurveTo(.5, -h, .5, -h + r);
    shape.lineTo(.5, h - r);
    shape.quadraticCurveTo(.5, h, .5 - r, h);
    shape.lineTo(-.5 + r, h);
    shape.quadraticCurveTo(-.5, h, -.5, h - r);
    shape.lineTo(-.5, -h + r);
    shape.quadraticCurveTo(-.5, -h, -.5 + r, -h);
  }
  const depth = chip ? .16 : .014;
  const g = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:false, curveSegments:chip ? 20 : 4});
  g.translate(0, 0, -depth / 2);
  const {position, uv} = g.attributes;
  const [caps, side] = g.groups;
  g.clearGroups();
  g.addGroup(0, caps.count / 2, 0);
  g.addGroup(caps.count / 2, caps.count / 2, 1);
  g.addGroup(side.start, side.count, 2);
  for (let i = 0; i < caps.count; i++) {
    uv.setXY(i, .5 + position.getX(i) * (position.getZ(i) < 0 ? -1 : 1), .5 + position.getY(i) / (2*h));
  }
  return g;
}

export function createFlight(scene) {
  const deck = new THREE.Group();
  scene.add(deck);
  const card = stock(false), chip = stock(true);
  const back = playingCard(), edge = new THREE.MeshBasicMaterial({color:0xaa6e33});
  const tokens = [chipFace(true), chipFace(false)];
  const ranks = ['10','J','Q','K','A'];
  const pieces = Array.from({length:13}, (_, i) => {
    const face = i < 5 ? playingCard(ranks[i]) : i < 7 ? back : tokens[i % 2];
    const mesh = new THREE.Mesh(i < 7 ? card : chip, [i < 7 ? back : face, face, edge]);
    deck.add(mesh);
    return mesh;
  });
  const crystal = new THREE.OctahedronGeometry(1);
  const facets = [];
  for (let i = 0; i < 8; i++) {
    const color = new THREE.Color([0xffe4af,0x55413e,0xb8cddd,0x3d424f][i % 4]);
    for (let j = 0; j < 3; j++) facets.push(color.r, color.g, color.b);
  }
  crystal.setAttribute('color', new THREE.Float32BufferAttribute(facets, 3));
  const shards = new THREE.InstancedMesh(crystal, new THREE.MeshBasicMaterial({vertexColors:true}), 72);
  shards.frustumCulled = false;
  deck.add(shards);
  const pose = new THREE.Object3D();
  return (p, aspect) => {
    deck.visible = p < .64;
    if (!deck.visible) return;
    const spread = Math.min(1, aspect * .95);
    const blast = 1 - (1 - smoothstep(p, .28, .36)) ** 2;
    const travel = smoothstep(p, .36, .49);
    const pull = smoothstep(p, .49, .64);
    const drift = smoothstep(p, 0, .18);
    const count = pieces.length + (blast > 0 ? shards.count : 0);
    for (let i = 0; i < count; i++) {
      const shard = i >= pieces.length;
      const item = shard ? pose : pieces[i];
      const fan = i < 5;
      const angle = (i - 2) * .38;
      const side = i % 2 ? -1 : 1;
      const rise = smoothstep(p, .12 + i * .009, .24 + i * .009);
      const spin = (i * 2.4 + .23 + Math.PI) % tau - Math.PI;
      // Width and height of the visible frustum at each object's depth.
      const zStart = fan ? .04 * i : Math.sin(i * 11) * 1.3;
      const half = (6 - zStart) * Math.tan(Math.PI / 8);
      const x = fan ? Math.sin(angle) * 2.07 * rise * spread : side * half * aspect * (.88 + .065 * Math.cos(spin + drift));
      const y = fan ? lerp(-.4, (Math.cos(angle) - .89) * 2.07 * spread, rise)
        : half * ([.64, .19, -.25, -.72][Math.floor((i - 5) / 2) % 4] + .12 * Math.sin(spin + drift));
      const depth = Math.sin(spin * 3) * 1.8 + travel * (1.8 + Math.cos(i) * 1.4);
      const theta = spin + travel * .88 + pull * tau * 1.32;
      const radius = 1.58 + .68 * Math.sin(i * 5) + (shard ? 1 : 0);
      const scale = fan ? spread * 1.24 * rise : shard ? .08 * blast : (i < 7 ? .84 : .43) * Math.min(1, aspect * 1.15);
      const shrink = 1 - pull;
      item.position.set(
        lerp(shard ? 0 : x, Math.cos(theta) * radius * Math.min(1.5, aspect), blast) * shrink,
        lerp(shard ? 0 : y, Math.sin(theta) * radius, blast) * shrink,
        lerp(zStart, depth, blast) * shrink - pull * 2
      );
      item.rotation.set(
        lerp(fan ? .07 : i < 7 ? .35 + drift * side : spin + drift, spin + travel, blast),
        lerp(fan ? (1 - rise) * Math.PI : -.24 * side + drift * .65, Math.sin(i * 24) * 3 + travel, blast) + pull * tau,
        lerp(fan ? -angle * rise : side * (.4 + drift), spin, blast) + pull * tau, 'ZYX'
      );

      if (shard) {
        item.scale.set(.38, 1.8 + Math.sin(i), .22).multiplyScalar(scale * shrink);
        item.updateMatrix();
        shards.setMatrixAt(i - pieces.length, item.matrix);
      } else {
        item.scale.setScalar(scale * shrink);
        item.visible = scale > .001;
      }
    }
    shards.visible = blast > 0;
    shards.instanceMatrix.needsUpdate = true;
  };
}
