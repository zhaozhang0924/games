uniform vec3 baseColor;
uniform vec3 accent;
uniform int modelId;
uniform int paint;
uniform vec3 eye;
uniform float shellFrac;
uniform sampler2D cityBadge;
uniform float hasCityBadge;

varying vec3 vN, vUnit, vRest, vWorld;
varying vec3 vTangent;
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

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Smooth 2D value noise (zero blocky edges, zero salt-and-pepper static)
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3. - 2. * f);
  float a = hash22(i).x;
  float b = hash22(i + vec2(1., 0.)).x;
  float c = hash22(i + vec2(0., 1.)).x;
  float d = hash22(i + vec2(1., 1.)).x;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Continuous 2D combed silky strand field (elongated soft fiber wisps + macro plush tufts)
// Returns vec3(strandAlpha, tuftTone, fiberHighlight)
vec3 silkyField2D(vec2 uv, float scale) {
  // Macro combed flow warp: groups adjacent silky hairs into soft brushed tufts
  float flow = noise2(uv * 9.5) - .5;
  float flow2 = noise2(uv * 17. + 3.1) - .5;
  vec2 p = uv * scale + vec2(flow * 4.2 + flow2 * 1.4, flow2 * 1.8);

  // Anisotropic silky fiber grid: fine across width, smoothly elongated along comb direction
  vec2 sp = vec2(p.x * 1.35, p.y * .46);

  // Two staggered smooth 2D hair layers (eliminates grid lines completely!)
  vec2 id1 = floor(sp);
  vec2 f1 = fract(sp) - .5;
  vec2 r1 = hash22(id1);
  vec2 c1 = (r1 - .5) * .46;
  float d1 = length((f1 - c1) * vec2(1.0, .82));
  float h1 = (.34 + .66 * r1.y) * (.82 + .34 * (flow + .5));

  vec2 sp2 = sp + vec2(.5, .5);
  vec2 id2 = floor(sp2);
  vec2 f2 = fract(sp2) - .5;
  vec2 r2 = hash22(id2 + 19.7);
  vec2 c2 = (r2 - .5) * .46;
  float d2 = length((f2 - c2) * vec2(1.0, .82));
  float h2 = (.34 + .66 * r2.y) * (.82 + .34 * (flow + .5));

  // Taper radius smoothly from plump plush base to feather-fine silky tip
  float rad = mix(.56, .16, pow(shellFrac, .88));
  float softEdge = mix(.22, .12, shellFrac);

  float w1 = (1. - smoothstep(rad - softEdge, rad + .06, d1)) * smoothstep(shellFrac - .18, shellFrac + .14, h1);
  float w2 = (1. - smoothstep(rad - softEdge, rad + .06, d2)) * smoothstep(shellFrac - .18, shellFrac + .14, h2);

  float alpha = max(w1, w2);
  float tone = mix(.91, 1.08, w1 >= w2 ? r1.x : r2.x);
  float silk = smoothstep(.18, .0, min(d1, d2)) * alpha;
  return vec3(alpha, tone, silk);
}

// Seamless triplanar projection of 2D silky fur onto any curved 3D plush mesh (zero pole pinching, zero cube slicing!)
vec3 evalSilkyFur(vec3 restPos, vec3 unitN, float scale) {
  vec3 w = pow(abs(normalize(unitN)), vec3(4.));
  w /= max(.0001, w.x + w.y + w.z);

  vec3 fx = silkyField2D(restPos.zy, scale);
  vec3 fy = silkyField2D(restPos.xz, scale);
  vec3 fz = silkyField2D(restPos.xy, scale);
  return fx * w.x + fy * w.y + fz * w.z;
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
  // Softly fade fur away right over glossy safety-eyes, mouths & city shirt badges
  float featureKeep = 1.;
  if (paint == 1 && vRest.z > .30) {
    if (modelId == 17) {
      vec2 fc = vRest.xy - vec2(-.68, 1.24);
      featureKeep = smoothstep(.85, 1.15, length(fc / vec2(.46, .42)));
    } else if (modelId == 100) {
      vec2 q = vec2(abs(vRest.x), vRest.y);
      float eClear = smoothstep(.88, 1.28, length((q - eye.xy) / (eye.z * 1.28)));
      float bClear = smoothstep(.85, 1.25, length((vRest.xy - vec2(0., 1.18)) / vec2(.16, .11)));
      featureKeep = min(eClear, bClear);
      if (vRest.y > .26 && vRest.y < .86 && abs(vRest.x) < .52 && vRest.z > .48) featureKeep = 0.;
    } else {
      vec2 q = vec2(abs(vRest.x), vRest.y);
      float eClear = smoothstep(.85, 1.22, length((q - eye.xy) / (eye.z * 1.26)));
      float mClear = smoothstep(.85, 1.22, length((vRest.xy - vec2(0., eye.y - .22)) / vec2(.25, .19)));
      featureKeep = min(eClear, mClear);
    }
  }
  if (paint == 17 && modelId == 17 && vRest.z > .30) {
    vec2 fc = vRest.xy - vec2(.58, 1.56);
    featureKeep = smoothstep(.85, 1.15, length(fc / vec2(.50, .46)));
  }
  if (paint == 20 && hasCityBadge > .5 && vUnit.z > .25) {
    vec2 bUv = vec2(vUnit.x / 1.18 + .5, vUnit.y / .94 + .48);
    if (bUv.x > .08 && bUv.x < .92 && bUv.y > .12 && bUv.y < .88) featureKeep = 0.;
  }
  if (featureKeep < .02) discard;

  vec3 n = normalize(vN);
  vec3 T = normalize(vTangent);

  float fiberScale = paint == 20 ? 58. : 46.;
  vec3 fur = evalSilkyFur(vRest, vUnit, fiberScale);

  // Smooth dense undercoat at low shells, feathery wispy silk tips at outer shells
  float baseCoat = smoothstep(.32, 0., shellFrac) * .55;
  float strandAlpha = max(fur.x, baseCoat);
  float rim = pow(1. - sat(abs(n.z)), 1.35);

  // Feather-soft continuous opacity per shell (no harsh noisy cutoff!)
  float shellOpacity = mix(.42, .22, shellFrac) * (1. + rim * .85);
  float alpha = sat(strandAlpha * shellOpacity * featureKeep);
  if (alpha < .012) discard;

  vec3 albedo = shellColor(baseColor, vRest, vUnit);

  // Subtle silk tonal depth across fibers & macro brushed tufts
  albedo = clamp(albedo * fur.y * mix(.92, 1.06, vClump), 0., 1.);

  // Soft wrap diffuse lighting (plush absorbs & scatters light smoothly across curved silhouettes)
  vec3 lightDir = normalize(vec3(-.58, .82, .72));
  float wrapDiff = sat((dot(n, lightDir) + .55) / 1.55);
  vec3 shadowCol = mix(albedo * .74 + vec3(.08, .06, .09), vec3(.78, .72, .78), .28);
  vec3 c = albedo * mix(shadowCol, vec3(1.04, 1.03, 1.01), smoothstep(.0, 1., wrapDiff));

  // Deep velvety root-to-tip self-shadowing (rich plush volume!)
  float rootShadow = mix(.68, 1.08, pow(shellFrac, .62));
  c *= rootShadow;

  // Authentic Kajiya-Kay shifted silky hair sheen (creates real brushed plush luster!)
  vec3 viewDir = vec3(0., 0., 1.);
  vec3 halfV = normalize(lightDir + viewDir);
  vec3 Tshift = normalize(T + n * (.18 * (vClump - .5)));
  float dotTH = dot(Tshift, halfV);
  float sinTH = sqrt(max(0., 1. - dotTH * dotTH));
  float kajiya = pow(sinTH, 16.) * smoothstep(.12, .95, shellFrac) * (.65 + .35 * fur.z);
  vec3 silkTint = mix(albedo, vec3(1., .99, .97), .72);
  c += silkTint * kajiya * .17;

  // Luminous soft backlit fuzz halo (signature real studio plush silhouette!)
  vec3 rimGlow = mix(albedo, vec3(1., .995, .97), .62);
  c += rimGlow * rim * (.26 + .20 * wrapDiff) * smoothstep(.08, 1., shellFrac);

  // Inter-part & tabletop AO
  float aos = vAO * (1. - .11 * exp(-max(0., vWorld.y) * 9.5));
  c *= mix(vec3(.36, .26, .34), vec3(1.), aos);

  gl_FragColor = vec4(c, alpha);
}
