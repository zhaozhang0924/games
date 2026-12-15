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

float sat(float v) { return clamp(v, 0., 1.); }
float bell(float v) { return exp(-v * v); }

float mask(float dist) {
  float w = clamp(fwidth(dist) * .6, .0015, .024);
  return 1. - smoothstep(-w, w, dist);
}

float oval(vec2 q, vec2 r) {
  return (length(q / r) - 1.) * min(r.x, r.y);
}

float lineDist(vec2 p, vec2 a, vec2 b) {
  vec2 v = b - a;
  return length(p - a - v * sat(dot(p - a, v) / dot(v, v)));
}

float roundLine(vec2 p, vec2 a, vec2 b, float r) { return mask(lineDist(p, a, b) - r); }
float ellipse(vec2 p, vec2 r) { return mask(oval(p, r)); }
float disc(vec2 p, float r) { return mask(length(p) - r); }

vec3 hash33(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

// Soft 3D cellular plush strand density (attached to vRest so fur squishes with the toy!)
vec2 plushStrand(vec3 p, float scale) {
  vec3 gp = p * scale;
  vec3 id = floor(gp);
  vec3 f = fract(gp);
  float minD = 1.5;
  float strandH = 0.;
  for (int dz = -1; dz <= 1; dz++) {
    for (int dy = -1; dy <= 1; dy++) {
      for (int dx = -1; dx <= 1; dx++) {
        vec3 off = vec3(float(dx), float(dy), float(dz));
        vec3 rnd = hash33(id + off);
        vec3 center = off + .18 + .64 * rnd;
        vec3 diff = f - center;
        float d = dot(diff, diff);
        if (d < minD) {
          minD = d;
          strandH = .38 + .62 * rnd.z;
        }
      }
    }
  }
  return vec2(sqrt(minD), strandH);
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
  // Trim fur over front facial features so glossy safety-eyes & cute smiles stay 100% crisp!
  if (paint == 1 && vRest.z > .30) {
    if (modelId == 17) {
      vec2 fc = vRest.xy - vec2(-.68, 1.24);
      if (length(fc / vec2(.46, .42)) < 1.) discard;
    } else if (modelId == 100) {
      // Keep Garlic Bird's close-set black bead eyes, tiny beak & lower belly 「武汉」 badge crisp!
      vec2 q = vec2(abs(vRest.x), vRest.y);
      if (length((q - eye.xy) / (eye.z * 1.45)) < 1.) discard;
      if (length((vRest.xy - vec2(0., 1.18)) / vec2(.18, .12)) < 1.) discard;
      if (vRest.y > .26 && vRest.y < .86 && abs(vRest.x) < .52 && vRest.z > .48) discard;
    } else {
      vec2 q = vec2(abs(vRest.x), vRest.y);
      float eyeDist = length((q - eye.xy) / (eye.z * 1.38));
      float mouthDist = length((vRest.xy - vec2(0., eye.y - .22)) / vec2(.28, .22));
      if (eyeDist < 1. || mouthDist < 1.) discard;
    }
  }
  if (paint == 17 && modelId == 17 && vRest.z > .30) {
    vec2 fc = vRest.xy - vec2(.58, 1.56);
    if (length(fc / vec2(.50, .46)) < 1.) discard;
  }
  // Keep city shirt printed badge crisp and unobstructed by outer fur shells
  if (paint == 20 && hasCityBadge > .5 && vUnit.z > .25) {
    vec2 bUv = vec2(vUnit.x / 1.18 + .5, vUnit.y / .94 + .48);
    if (bUv.x > .08 && bUv.x < .92 && bUv.y > .12 && bUv.y < .88) discard;
  }

  vec3 n = normalize(vN);
  float density = paint == 20 ? 34. : 27.;
  vec2 st = plushStrand(vRest, density);
  float dist = st.x;
  float strandH = st.y;

  // Taper soft downy tufts toward tips
  float radius = mix(.56, .16, shellFrac);
  float tipFade = smoothstep(shellFrac - .16, shellFrac + .18, strandH);
  float radial = 1. - smoothstep(radius - .16, radius + .12, dist);
  float alpha = radial * tipFade * mix(.92, .68, shellFrac);

  // Boost silhouette fluffiness at grazing angles
  float rim = pow(1. - sat(abs(n.z)), 1.35);
  alpha = sat(alpha * (1. + rim * .38));
  if (alpha < .06) discard;

  vec3 albedo = shellColor(baseColor, vRest, vUnit);

  // Soft plush wool lighting (diffuse wrap + root-to-tip AO + downy rim glow)
  float key = dot(n, normalize(vec3(-.66, .84, .68)));
  float light = smoothstep(-.95, 1.05, key);
  vec3 shadow = vec3(.78, .66, .74);
  vec3 c = albedo * mix(shadow, vec3(1.03, 1.02, 1.01), light);

  // Root-to-tip self-shadowing makes tufts look deeply 3D & fluffy!
  float depthShade = mix(.78, 1.08, shellFrac);
  c *= depthShade;

  // Warm downy backlit peach-fuzz halo along outer edges
  vec3 fuzzGlow = mix(albedo, vec3(1., .985, .96), .58);
  c += fuzzGlow * rim * (.22 + .18 * light) * (.55 + .45 * shellFrac);

  // Subtle floor & inter-part AO
  float aos = vAO * (1. - .12 * exp(-max(0., vWorld.y) * 9.5));
  c *= mix(vec3(.34, .22, .32), vec3(1.), aos);

  gl_FragColor = vec4(c, alpha);
}
