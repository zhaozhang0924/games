uniform vec3 baseColor;
uniform vec3 accent;
uniform int modelId;
uniform int paint;
uniform vec3 eye;
uniform float shellFrac;
uniform sampler2D cityBadge;
uniform float hasCityBadge;

varying vec3 vN, vUnit, vRest, vWorld;
varying float vAO;
varying float vClump;

float sat(float v) { return clamp(v, 0., 1.); }

float mask(float dist) {
  float w = clamp(fwidth(dist) * .6, .0015, .024);
  return 1. - smoothstep(-w, w, dist);
}

float oval(vec2 q, vec2 r) {
  return (length(q / r) - 1.) * min(r.x, r.y);
}

float disc(vec2 p, float r) { return mask(length(p) - r); }

vec3 hash33(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

// Fast 3D smooth value noise for natural plush fur clumping & subtle color variation
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3. - 2. * f);
  float n000 = hash33(i + vec3(0., 0., 0.)).x;
  float n100 = hash33(i + vec3(1., 0., 0.)).x;
  float n010 = hash33(i + vec3(0., 1., 0.)).x;
  float n110 = hash33(i + vec3(1., 1., 0.)).x;
  float n001 = hash33(i + vec3(0., 0., 1.)).x;
  float n101 = hash33(i + vec3(1., 0., 1.)).x;
  float n011 = hash33(i + vec3(0., 1., 1.)).x;
  float n111 = hash33(i + vec3(1., 1., 1.)).x;
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
}

// Fast staggered BCC 3D fine silky fiber strand evaluation (2 taps = 13x faster + ultra-fine detail!)
vec3 evalFiber(vec3 p, float scale, float clumpMod) {
  vec3 gp = p * scale;

  // Lattice A
  vec3 idA = floor(gp);
  vec3 fA = fract(gp) - .5;
  vec3 rA = hash33(idA);
  float dA = length(fA - (rA - .5) * .48);
  float hA = (.20 + .80 * rA.z) * clumpMod;

  // Staggered Lattice B (eliminates grid regularity & doubles perceived silk density)
  vec3 gpB = gp + .5;
  vec3 idB = floor(gpB);
  vec3 fB = fract(gpB) - .5;
  vec3 rB = hash33(idB + 17.3);
  float dB = length(fB - (rB - .5) * .48);
  float hB = (.20 + .80 * rB.z) * clumpMod;

  // Pick the fiber with stronger coverage at this shell height
  float rad = mix(.48, .13, pow(shellFrac, .85));
  float aA = (1. - smoothstep(rad * .45, rad, dA)) * smoothstep(shellFrac - .10, shellFrac + .14, hA);
  float aB = (1. - smoothstep(rad * .45, rad, dB)) * smoothstep(shellFrac - .10, shellFrac + .14, hB);
  float tint = aA >= aB ? rA.x : rB.x;
  return vec3(max(aA, aB), max(hA, hB), tint);
}

vec3 shellColor(vec3 c, vec3 p, vec3 u) {
  float x = abs(p.x);
  if (paint == 1) {
    if (modelId == 0) {
      float y = p.y - .033 * cos(x * 7.);
      float blaze = 1. - smoothstep(.0, .78, x);
      float line = y - (1.427 + .39 * blaze + .062 * cos(p.z * 4.5));
      line += .275 * smoothstep(-.2, .92, -p.z);
      float orange = smoothstep(-.014, .014, line);
      vec3 ginger = accent + vec3(.013, .035, .048) * p.z;
      c = mix(c, ginger, orange);
    }
    if (modelId == 1 && p.z > 0.) {
      c = mix(c, vec3(1., .966, .924), mask(oval(vec2(p.x, p.y - .01), vec2(.627, .64))));
    }
    if (modelId == 3 && p.z > 0.) {
      c = mix(c, vec3(1., .957, .746), mask(oval(vec2(p.x, p.y - .06), vec2(.861, .676))));
    }
    if (modelId == 11 && p.z > .05) {
      float belly = mask(oval(vec2(p.x, p.y - .86), vec2(1.04, .82))) * smoothstep(.05, .25, p.z);
      c = mix(c, vec3(.96, .93, .84), belly);
    }
    if (modelId == 101 && p.z > .12) {
      vec2 ep = vec2(abs(p.x) - eye.x, p.y - eye.y);
      vec2 rp = vec2(ep.x * .94 + ep.y * .34, -ep.x * .34 + ep.y * .94);
      c = mix(c, vec3(.14, .14, .17), mask(oval(rp, vec2(.24, .29))));
    }
    if (modelId == 104 && p.z > .12) {
      float maskL = oval(vec2(abs(p.x) - .26, p.y - 1.62), vec2(.44, .46));
      float maskB = oval(vec2(p.x, p.y - 1.38), vec2(.62, .42));
      c = mix(c, vec3(1., .98, .95), mask(min(maskL, maskB)) * smoothstep(.12, .30, p.z));
    }
    if (modelId == 109 && p.z > .12) {
      c = mix(c, vec3(1., .96, .88), mask(oval(vec2(p.x, p.y - 1.54), vec2(.82, .62))) * smoothstep(.12, .28, p.z));
    }
    if (modelId == 126 && p.z > 0.) {
      c = mix(c, vec3(1., .99, .96), mask(oval(vec2(p.x - .46, p.y - 1.76), vec2(.44, .34))) * .88);
    }
  }
  if (paint == 11) {
    c = mix(c, vec3(.14, .12, .13), smoothstep(.34, .42, u.y));
  }
  if (paint == 21) {
    float lat = asin(clamp(u.y, -1., 1.)) * 2.4;
    float lon = atan(u.x, u.z) * 1.9 + .5 * mod(floor(lat), 2.);
    vec2 q = fract(vec2(lon, lat)) - .5;
    c = mix(c, vec3(1., .98, .94), disc(q, .22) * smoothstep(-.15, .15, u.y));
  }
  return c;
}

void main() {
  // Trim fur cleanly around glossy safety-eyes, mouths & city shirt badges
  if (paint == 1 && vRest.z > .30) {
    if (modelId == 17) {
      vec2 fc = vRest.xy - vec2(-.68, 1.24);
      if (length(fc / vec2(.46, .42)) < 1.) discard;
    } else if (modelId == 100) {
      vec2 q = vec2(abs(vRest.x), vRest.y);
      if (length((q - eye.xy) / (eye.z * 1.35)) < 1.) discard;
      if (length((vRest.xy - vec2(0., 1.18)) / vec2(.16, .11)) < 1.) discard;
      if (vRest.y > .26 && vRest.y < .86 && abs(vRest.x) < .52 && vRest.z > .48) discard;
    } else {
      vec2 q = vec2(abs(vRest.x), vRest.y);
      float eyeDist = length((q - eye.xy) / (eye.z * 1.32));
      float mouthDist = length((vRest.xy - vec2(0., eye.y - .22)) / vec2(.26, .20));
      if (eyeDist < 1. || mouthDist < 1.) discard;
    }
  }
  if (paint == 17 && modelId == 17 && vRest.z > .30) {
    vec2 fc = vRest.xy - vec2(.58, 1.56);
    if (length(fc / vec2(.50, .46)) < 1.) discard;
  }
  if (paint == 20 && hasCityBadge > .5 && vUnit.z > .25) {
    vec2 bUv = vec2(vUnit.x / 1.18 + .5, vUnit.y / .94 + .48);
    if (bUv.x > .08 && bUv.x < .92 && bUv.y > .12 && bUv.y < .88) discard;
  }

  vec3 n = normalize(vN);

  // Macro plush clump field warps fine hair coordinates so neighboring fibers lean together in soft tufts!
  float clump = noise3(vRest * 10.5);
  float clump2 = noise3(vRest * 19.0 + 4.7);
  vec3 combWarp = vec3(
    (clump - .5) * .055,
    (clump2 - .5) * .045 - .022 * shellFrac,
    (vClump - .5) * .045
  );
  vec3 furPos = vRest + combWarp;

  // Fine silky individual hair fibers (scale 74) + secondary under-down fluff (scale 44)
  float baseScale = paint == 20 ? 82. : 72.;
  float clumpHeight = .76 + .36 * clump;
  vec3 fine = evalFiber(furPos, baseScale, clumpHeight);
  vec3 down = evalFiber(furPos * 1.0 + vec3(2.3, 1.7, .9), baseScale * .58, clumpHeight * .82);

  float density = max(fine.x, down.x * (1. - shellFrac * .55));
  float rim = pow(1. - sat(abs(n.z)), 1.25);

  // Silky dense plush opacity: lush near roots, feathery soft wispy tips at silhouette
  float alpha = density * mix(.96, .78, shellFrac) * (1. + rim * .34);
  if (alpha < .05) discard;

  vec3 albedo = shellColor(baseColor, vRest, vUnit);

  // Natural per-strand & per-clump tonal richness (like real dyed plush faux-fur!)
  float strandTone = mix(.92, 1.07, fine.z) * mix(.93, 1.06, clump);
  albedo = clamp(albedo * strandTone, 0., 1.);

  // Soft studio lightbox fur illumination
  float key = dot(n, normalize(vec3(-.66, .84, .68)));
  float light = smoothstep(-.98, 1.04, key);
  vec3 shadow = mix(vec3(.74, .64, .71), albedo * .72 + vec3(.14, .11, .14), .45);
  vec3 c = albedo * mix(shadow, vec3(1.04, 1.03, 1.01), light);

  // Deep root-to-tip self-shadowing (the secret to realistic 3D plush depth!)
  float rootAO = mix(.66, 1.09, pow(shellFrac, .68));
  c *= rootAO;

  // Soft silky anisotropic sheen across combed tufts
  vec3 halfV = normalize(vec3(-.38, .62, 1.02));
  float fiberSheen = pow(1. - abs(dot(n, halfV) - .28), 6.) * smoothstep(.2, .95, shellFrac);
  vec3 sheenCol = mix(albedo, vec3(1., .99, .97), .65);
  c += sheenCol * fiberSheen * .11;

  // Luminous downy backlit halo along outer silhouette edges (matches real plush photography!)
  vec3 rimGlow = mix(albedo, vec3(1., .99, .96), .64);
  c += rimGlow * rim * (.24 + .22 * light) * smoothstep(.1, 1., shellFrac);

  // Inter-part & tabletop AO
  float aos = vAO * (1. - .12 * exp(-max(0., vWorld.y) * 9.5));
  c *= mix(vec3(.32, .22, .30), vec3(1.), aos);

  gl_FragColor = vec4(c, sat(alpha));
}
