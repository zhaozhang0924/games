uniform vec3 baseColor;
uniform vec3 accent;
uniform int modelId;
uniform int paint;
uniform vec3 eye;
uniform vec2 look;
uniform float blink;
uniform float smile;
uniform float stretch;
uniform float joy;

varying vec3 vN, vUnit, vRest, vWorld;
varying float vAO;

float sat(float v) { return clamp(v, 0., 1.); }
float sq(float v) { return v * v; }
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

vec3 ink = vec3(.255, .131, .121);

vec3 colorize(vec3 c, vec3 p, vec3 u) {
  float x = abs(p.x);
  if (paint == 1) {
    if (modelId == 0) {
      // Cream blaze with tangerine patches and three darker tabby stripes.
      float y = p.y - .033 * cos(x * 7.);
      float blaze = 1. - smoothstep(.0, .78, x);
      float line = y - (1.427 + .39 * blaze + .062 * cos(p.z * 4.5));
      line += .275 * smoothstep(-.2, .92, -p.z);
      float orange = smoothstep(-.014, .014, line);
      vec3 ginger = accent + vec3(.013, .035, .048) * p.z;
      vec2 top = vec2(x, p.z);
      float stripe = oval(top - vec2(0., -.06), vec2(.125, .767));
      stripe = min(stripe, oval(top - vec2(.436 - .128 * p.z, -.137), vec2(.116, .707)));
      ginger = mix(ginger, vec3(.976, .49, .172), .78 * mask(stripe));
      c = mix(c, ginger, orange);
      if (p.z < -.03) {
        float back = oval(vec2(x - .87, p.y - .7), vec2(.578, .472));
        c = mix(c, accent, mask(back) * smoothstep(.03, .39, -p.z));
      }
    }
    if (modelId == 1 && p.z > 0.) {
      float d = oval(vec2(p.x, p.y - .01), vec2(.627, .64));
      c = mix(c, vec3(1., .966, .924), mask(d));
    }
    if (modelId == 3) {
      if (p.z > .0) {
        c = mix(c, vec3(1., .957, .746), mask(oval(vec2(p.x, p.y - .06), vec2(.861, .676))));
      }
      float s = length(vec2(x - .967, p.y - 1.706)) - .103;
      s = min(s, length(vec2(x - 1.185, p.y - 1.49)) - .065);
      c = mix(c, accent, .54 * mask(s));
    }
    if (modelId == 4) {
      float spot = length(vec2(x - .013, p.y - 2.14)) - .078;
      spot = min(spot, length(vec2(x - .216, p.y - 2.079)) - .051);
      c = mix(c, vec3(1., .83, .974), mask(spot) * .75);
    }
  }
  if (paint == 2 || paint == 5) {
    float size = paint == 2 ? .623 : .55;
    float d = oval(vec2(u.x, u.y - .076), vec2(size, paint == 2 ? .73 : .79));
    float inner = mask(d) * smoothstep(.03, .22, u.z);
    vec3 pink = mix(vec3(1., .524, .574), vec3(1., .766, .735), u.y * .6 + .43);
    c = mix(c, pink, inner);
    c += .078 * bell((d - .059) * 18.);
    c *= 1. - .093 * bell((d + .075) * 13.);
  }
  if (paint == 3 && u.z > .48) {
    vec2 q = vec2(abs(u.x) - .27 + .05 * u.y, u.y - .035);
    float d = lineDist(q, vec2(0., -.278), vec2(.0, .18));
    c -= vec3(.068, .156, .162) * bell(d * 13.);
    c += vec3(.043) * bell((d - .103) * 20.);
  }
  if (paint == 4) {
    float b = mask(abs(u.y - .56) - .162);
    b += mask(abs(u.y + .079) - .119);
    c = mix(c, vec3(.977, .47, .147), .81 * sat(b));
    c = mix(c, vec3(1., .954, .829), smoothstep(.82, .84, u.y));
  }
  if (paint == 6) {
    float lat = asin(clamp(u.y, -1., 1.)) * 2.83;
    float lon = atan(u.x, u.z) * 2.228 + .5 * mod(floor(lat), 2.);
    vec2 q = fract(vec2(lon, lat)) - .5;
    c = mix(c, vec3(1., .905, .613), ellipse(q, vec2(.094, .173)));
  }
  if (paint == 7) {
    c = mix(c, vec3(.667, .314, .121), .55 * disc(vec2(abs(u.x) - .25, u.z - .65), .061) * step(.0, u.y));
  }
  if (paint == 9 || paint == 10) {
    // Subtle ribbed knit texture for sweater
    float rib = sin(p.x * 58.) * .018;
    c += vec3(rib, rib * .9, rib * .85);
    if (paint == 9 && p.z > .08) {
      // Soft rounded sweetheart neckline revealing upper collarbone skin
      float neckD = oval(vec2(p.x, p.y - 1.56), vec2(.38, .28));
      float skinMask = mask(neckD);
      c = mix(c, vec3(1., .894, .831), skinMask);
      // Delicate rose trim along neckline edge
      float trim = bell(neckD * 34.) * .35;
      c = mix(c, vec3(1., .76, .82), trim);
    }
  }
  return c;
}

vec3 face(vec3 c, vec3 p) {
  vec2 q = vec2(abs(p.x), p.y);
  float k = sign(p.x);
  float closed = max(blink, smoothstep(.16, .59, smile));
  vec2 ep = (q - eye.xy) / eye.z;
  float eyeH = (1. - closed) * 1.095;
  float eyeRad = .91;
  vec2 cp = vec2(ep.x * k, ep.y) - look * .12;
  float lid = 1. - smoothstep(.58, .91, closed);

  vec2 b = vec2(q.x - eye.x - .174, q.y - eye.y + .177);
  float cheek = length(b / vec2(.191, .099));
  c = mix(c, vec3(1., .438, .53), (.73 + .19 * smile) * exp(-.69 * cheek * cheek));
  vec2 bp = b;
  bp.x = abs(b.x + .29 * b.y) - .04;
  c = mix(c, vec3(.933, .316, .406), roundLine(bp, vec2(0., -.021), vec2(0., .015), .012) * .66);

  // Glossy dark chocolate eyes. All highlights follow the attached face UVs.
  vec2 cur = vec2(cp.x, cp.y / max(.13, eyeH));
  float d = length(cur / vec2(eyeRad, 1.));
  vec3 iris = mix(vec3(.171, .087, .077), vec3(.454, .241, .154), .17 + .74 * smoothstep(.15, 1., -cur.y));
  iris += vec3(.171, .094, .052) * bell((d - .81) * 9.) * smoothstep(.25, .82, -cur.y);
  float spec = disc(cur - vec2(-.273, .366), .227);
  spec += disc(cur - vec2(.283, .116), .092) * .9;
  iris = mix(iris, vec3(1., .985, .95), sat(spec));
  c = mix(c, vec3(.565, .24, .175), .19 * bell((d - 1.02) * 4.1) * lid);
  c = mix(c, iris, mask(d - 1.) * lid);

  float happy = sin(smile * 1.56);
  float arch = happy * (.343 - .81 * cp.x * cp.x);
  vec2 lp = vec2(max(0., abs(cp.x) - .821), cp.y - arch);
  c = mix(c, ink, mask(length(lp) - .207) * smoothstep(.36, .85, closed));

  if (modelId == 2) return c;

  vec2 m = vec2(q.x, q.y - eye.y + .095);
  if (modelId == 0 || modelId == 1) {
    float w = .093;
    float curve = length(vec2(m.x - w, m.y + .038));
    float mouth = ellipse(m - vec2(0., -.133), vec2(.081, .047 + .072 * joy));
    mouth *= mask(w - curve) * mask(m.y + .046);
    c = mix(c, vec3(.562, .174, .212), mouth * joy);
    c = mix(c, vec3(.995, .45, .502), mouth * joy * ellipse(m - vec2(.02, -.221), vec2(.083, .059)));

    float smileLine = mask(abs(curve - w) - .0185) * mask(m.y + .049);
    smileLine = max(smileLine, disc(m - vec2(2. * w, -.056), .018));
    smileLine = max(smileLine, roundLine(m, vec2(0., -.056), vec2(0., .016), .018));
    c = mix(c, ink, smileLine);

    vec2 n = m - vec2(0., .035);
    n.x *= 1. - sat(n.y * 10.) * .22;
    c = mix(c, modelId == 0 ? vec3(.569, .243, .206) : vec3(.895, .335, .435), ellipse(n, vec2(.062, .045)));
    c = mix(c, vec3(1., .897, .843), ellipse(n - vec2(-k * .017, .021), vec2(.019, .0095)) * .59);

    if (modelId == 0) {
      vec2 wq = vec2(q.x - 1.033, q.y - eye.y + .133);
      float a = roundLine(wq, vec2(-.071, .032), vec2(.087, .058), .013);
      a += roundLine(wq, vec2(-.053, -.053), vec2(.071, -.092), .013);
      c = mix(c, vec3(.458, .232, .18), sat(a) * .86);
    }
  } else if (modelId == 3) {
    float jaw = max(
      mask(abs(length(m - vec2(0., .108)) - .258) - .021) * mask(m.y + .054),
      disc(m - vec2(.2, -.056), .021)
    );
    c = mix(c, ink, jaw);
    c = mix(c, ink, roundLine(m, vec2(.078, .095), vec2(.078, .077), .017));
    if (k > 0.) {
      c = mix(c, vec3(1.), ellipse(m - vec2(.123, -.175), vec2(.046, .064)) * mask(m.y + .142));
    }
  } else if (modelId == 5) {
    // Cute curved anime eyelashes along upper eyelid rim
    vec2 lashP = vec2(cp.x, cp.y - (1.06 - .32 * cp.x * cp.x));
    float lash = mask(abs(lashP.y) - .1) * mask(abs(cp.x) - 1.02) * lid;
    c = mix(c, ink, lash * .88);
    // Tiny cute nose dot
    c = mix(c, vec3(.86, .58, .54), disc(m - vec2(0., -.02), .015) * .45);
    // Sweet coral-pink smile that opens cheerfully when squished
    vec2 sm = m - vec2(0., -.15);
    float openH = .018 + .055 * joy;
    float lip = ellipse(sm, vec2(.092 + .018 * joy, openH));
    c = mix(c, vec3(.93, .42, .51), lip * (.75 + .25 * joy));
    float innerM = ellipse(sm - vec2(0., -.01), vec2(.066, openH * .65));
    c = mix(c, vec3(.65, .21, .28), innerM * joy * .85);
    float smileArc = mask(abs(length(sm - vec2(0., .12)) - .145) - .013) * mask(sm.y - .015) * mask(abs(sm.x) - .102);
    c = mix(c, vec3(.58, .24, .26), smileArc * (1. - joy * .65));
  } else {
    float o = oval(m, vec2(.124, .113 + stretch * .041));
    c = mix(c, vec3(.895, .415, .519), mask(o));
    c = mix(c, vec3(.49, .19, .294), mask(o + .059));
  }

  return c;
}

void main() {
  vec3 n = normalize(vN);
  vec3 albedo = colorize(baseColor, vRest, vUnit);

  float key = dot(n, normalize(vec3(-.66, .84, .68)));
  float light = smoothstep(-.88, 1.11, key);
  float soft = 1. - light;
  vec3 shadow = vec3(.767, .606, .648);
  vec3 c = albedo * mix(shadow, vec3(1.016, 1.015, 1.006), light);
  c += vec3(.058, .019, .007) * soft;

  float edge = pow(1. - sat(n.z), 2.);
  float bounced = smoothstep(.35, .97, -n.y);
  c += vec3(.097, .071, .052) * bounced;
  c += vec3(.128, .116, .12) * edge * (.52 + .48 * light);
  c += vec3(.072, .051, .039) * smoothstep(.61, .939, n.x) * smoothstep(-.6, .64, n.y);

  // Broad studio lights and a small bloom on the rubber skin.
  vec3 halfV = normalize(vec3(-.43, .58, 1.05));
  float glossy = max(0., dot(n, halfV));
  c += vec3(.125, .124, .105) * pow(glossy, 18.);
  c += vec3(.094, .086, .082) * pow(glossy, 116.);

  vec2 panel = vec2(n.x * .83 + n.y * .558, -n.x * .558 + n.y * .83);
  float gloss = oval(panel - vec2(-.156, .711), vec2(.169, .056));
  c += vec3(.184, .203, .222) * (1. - smoothstep(-.036, .051, gloss)) * smoothstep(.23, .65, n.z);

  float aos = vAO * (1. - .129 * exp(-max(0., vWorld.y) * 9.5));
  c *= mix(vec3(.266, .074, .125), vec3(1.), aos);

  float pores = fract(sin(dot(gl_FragCoord.xy, vec2(12.431, 72.217))) * 4328.545);
  c += (pores - .5) * .014;

  if (paint == 1 && vRest.z > .23) c = face(c, vRest);
  gl_FragColor = vec4(c, 1.);
}
