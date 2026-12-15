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
uniform sampler2D cityBadge;
uniform float hasCityBadge;
uniform float plush;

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

float chevronMark(vec2 p, vec2 center, float w, float h) {
  vec2 q = p - center;
  float arc = abs(q.y + .42 * (q.x * q.x) / max(.001, w * w) - h * .3);
  return mask(arc - .036) * mask(abs(q.x) - w);
}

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
    if (modelId == 8 && p.z < -.22) {
      // Pikachu back brown stripes
      float b1 = oval(vec2(p.x, p.y - 1.02), vec2(.78, .125));
      float b2 = oval(vec2(p.x, p.y - .66), vec2(.72, .12));
      float stripe = max(mask(b1), mask(b2)) * smoothstep(.22, .48, -p.z);
      c = mix(c, vec3(.52, .29, .12), stripe * .94);
    }
    if (modelId == 11 && p.z > .05) {
      // Totoro cream belly + 2 rows of iconic grey chevron marks
      float belly = mask(oval(vec2(p.x, p.y - .86), vec2(1.04, .82))) * smoothstep(.05, .25, p.z);
      vec3 bellyCol = vec3(.96, .93, .84);
      float ch = 0.;
      ch = max(ch, chevronMark(p.xy, vec2(0., 1.32), .16, .12));
      ch = max(ch, chevronMark(vec2(x, p.y), vec2(.44, 1.24), .15, .11));
      ch = max(ch, chevronMark(vec2(x, p.y), vec2(.24, .96), .15, .11));
      ch = max(ch, chevronMark(vec2(x, p.y), vec2(.66, .88), .14, .10));
      bellyCol = mix(bellyCol, vec3(.48, .51, .55), ch * .88);
      c = mix(c, bellyCol, belly);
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
      float neckD = oval(vec2(p.x, p.y - 1.56), vec2(.38, .28));
      float skinMask = mask(neckD);
      c = mix(c, vec3(1., .894, .831), skinMask);
      float trim = bell(neckD * 34.) * .35;
      c = mix(c, vec3(1., .76, .82), trim);
    }
  }
  if (paint == 11) {
    // Pikachu black-tipped ears
    float tip = smoothstep(.34, .42, u.y);
    c = mix(c, vec3(.14, .12, .13), tip);
  }
  if (paint == 12) {
    // Hello Kitty blue overalls over red shirt
    float redTop = smoothstep(.50, .58, u.y);
    float strap = mask(abs(abs(p.x) - .30) - .095) * step(.1, u.y) * smoothstep(.0, .2, p.z);
    c = mix(c, vec3(.937, .196, .282), redTop * (1. - strap));
  }
  if (paint == 13) {
    // Sailor Moon blue sailor collar with twin white stripes
    if (p.z > .0) {
      float vCollar = step(p.y, 1.62) * smoothstep(-.02, .02, p.y - (1.14 + x * .56));
      float edgeDist = abs(p.y - (1.20 + x * .56));
      float stripe = mask(edgeDist - .022) * vCollar;
      vec3 blueCol = mix(vec3(.17, .42, .88), vec3(1.), stripe);
      c = mix(c, blueCol, vCollar);
      float skinV = mask(oval(vec2(p.x, p.y - 1.54), vec2(.24, .22)));
      c = mix(c, vec3(1., .90, .85), skinV);
    } else if (p.y > 1.18) {
      c = vec3(.17, .42, .88);
      float backStripe = mask(abs(p.y - 1.24) - .024);
      c = mix(c, vec3(1.), backStripe);
    }
  }
  if (paint == 14 && p.z > .10) {
    // Luffy open red vest revealing warm chest skin + iconic X scar
    float openMask = mask(x - .22) * smoothstep(.10, .25, p.z);
    vec3 chest = vec3(1., .886, .784);
    vec2 sp = vec2(p.x, p.y - 1.16);
    float scar = max(
      roundLine(sp, vec2(-.13, -.11), vec2(.13, .11), .018),
      roundLine(sp, vec2(-.13, .11), vec2(.13, -.11), .018)
    );
    chest = mix(chest, vec3(.78, .50, .44), scar * .78);
    c = mix(c, chest, openMask);
  }
  if (paint == 15) {
    // Maruko white shirt + two red suspender straps + rounded collar line
    float strap = mask(abs(x - .29) - .078) * smoothstep(-.1, .15, p.z);
    c = mix(c, vec3(.90, .26, .33), strap);
    if (p.z > .10) {
      float colLine = mask(abs(oval(vec2(p.x, p.y - 1.50), vec2(.34, .18))) - .015);
      c = mix(c, vec3(.84, .82, .85), colLine * .55);
    }
  }
  if (paint == 16) {
    // Boa Hancock crimson cheongsam with delicate gold diagonal hem trim & subtle shimmer
    float scalePat = sin(p.x * 26. + p.y * 16.) * sin(p.x * 26. - p.y * 16.);
    c += vec3(.06, .02, .01) * smoothstep(.35, .85, scalePat);
    if (p.z > .08 && p.y > 1.32 && p.y < 1.52) {
      float goldTrim = mask(abs(p.y - (1.42 + p.x * .16)) - .022) * mask(x - .42);
      c = mix(c, vec3(.96, .79, .30), goldTrim);
    }
  }
  if (modelId == 17 && (paint == 1 || paint == 17)) {
    // Larva segmented warm cream-orange belly folds on lower front
    float cx = paint == 1 ? -.68 : .58;
    float maxY = paint == 1 ? .66 : .90;
    float lx = p.x - cx;
    if (p.z > .12 && p.y < maxY) {
      float bellyMask = mask(oval(vec2(lx, p.y - maxY * .52), vec2(.44, maxY * .52))) * smoothstep(.12, .34, p.z);
      float seg = .5 + .5 * sin(p.y * 28.);
      vec3 bellyCol = paint == 1
        ? mix(vec3(.96, .52, .24), vec3(1., .76, .48), seg)
        : mix(vec3(.98, .72, .22), vec3(1., .92, .62), seg);
      c = mix(c, bellyCol, bellyMask * .86);
    }
  }
  if (paint == 18 && p.z > .25) {
    // Snoopy wide happy curved Peanuts smile on muzzle + rosy cheek glow on squish
    vec2 sp = vec2(abs(p.x), p.y - 1.66);
    float curveY = .32 * sp.x * sp.x;
    float smileArc = mask(abs(sp.y - curveY) - .02) * mask(sp.x - .48);
    float dimple = disc(sp - vec2(.48, .32 * .48 * .48), .024);
    float openH = .08 * joy;
    float openM = ellipse(vec2(p.x, p.y - 1.62), vec2(.24, max(.001, openH))) * step(.05, joy) * mask(sp.y - curveY);
    c = mix(c, vec3(.95, .44, .52), openM * joy * .92);
    c = mix(c, vec3(.12, .11, .13), sat(smileArc + dimple));
    float cheek = length(vec2(abs(p.x) - .46, p.y - 1.82) / vec2(.14, .09));
    c = mix(c, vec3(1., .56, .64), (.22 + .45 * smile) * exp(-.9 * cheek * cheek));
  }
  if (paint == 19 && p.z < -.22) {
    // Snoopy iconic black oval spot on back
    float spot = mask(oval(vec2(p.x, p.y - .82), vec2(.40, .34))) * smoothstep(.22, .45, -p.z);
    c = mix(c, vec3(.11, .11, .13), spot);
  }
  if (paint == 1 && modelId == 100 && hasCityBadge > .5 && p.z > .35) {
    // Print stitched 「武汉」 city badge cleanly on lower belly of the seamless Garlic Bird puffball!
    vec2 bUv = vec2(p.x / 1.18 + .5, (p.y - .56) / .70 + .5);
    if (bUv.x >= 0. && bUv.x <= 1. && bUv.y >= 0. && bUv.y <= 1.) {
      vec4 badge = texture2D(cityBadge, bUv);
      c = mix(c, badge.rgb, badge.a * smoothstep(.35, .58, p.z));
    }
  }
  if (paint == 20 && hasCityBadge > .5 && u.z > .22) {
    // City mascot shirt printed with crisp Chinese city name via CanvasTexture!
    vec2 bUv = vec2(u.x / 1.18 + .5, u.y / .94 + .48);
    if (bUv.x >= 0. && bUv.x <= 1. && bUv.y >= 0. && bUv.y <= 1.) {
      vec4 badge = texture2D(cityBadge, bUv);
      c = mix(c, badge.rgb, badge.a * smoothstep(.22, .38, u.z));
    }
  }
  if (paint == 1 && modelId == 101 && p.z > .12) {
    // Chengdu Huahua Panda: iconic tilted black oval eye patches!
    vec2 ep = vec2(abs(p.x) - eye.x, p.y - eye.y);
    vec2 rp = vec2(ep.x * .94 + ep.y * .34, -ep.x * .34 + ep.y * .94);
    float patchM = mask(oval(rp, vec2(.24, .29)));
    c = mix(c, vec3(.14, .14, .17), patchM);
  }
  if (paint == 1 && modelId == 104 && p.z > .12) {
    // Harbin Taoxue Penguin: heart-shaped cream-white face mask!
    float maskL = oval(vec2(abs(p.x) - .26, p.y - 1.62), vec2(.44, .46));
    float maskB = oval(vec2(p.x, p.y - 1.38), vec2(.62, .42));
    c = mix(c, vec3(1., .98, .95), mask(min(maskL, maskB)) * smoothstep(.12, .30, p.z));
  }
  if (paint == 1 && modelId == 109 && p.z > .12) {
    // Guangzhou Cute Lion: festive cream face oval + golden brow trim!
    float faceOv = mask(oval(vec2(p.x, p.y - 1.54), vec2(.82, .62))) * smoothstep(.12, .28, p.z);
    c = mix(c, vec3(1., .96, .88), faceOv);
  }
  if (paint == 1 && modelId == 121 && p.z > .15) {
    // Shenyang Northeast Tiger: classic forehead "王" stripes!
    vec2 tp = vec2(p.x, p.y - 2.02);
    float s1 = roundLine(tp, vec2(-.20, .14), vec2(.20, .14), .028);
    float s2 = roundLine(tp, vec2(-.16, .0), vec2(.16, .0), .028);
    float s3 = roundLine(tp, vec2(-.22, -.14), vec2(.22, -.14), .028);
    float sv = roundLine(tp, vec2(0., -.14), vec2(0., .14), .028);
    c = mix(c, vec3(.23, .15, .13), sat(s1 + s2 + s3 + sv) * .9);
  }
  if (paint == 1 && modelId == 122 && p.z > .12) {
    // Changchun Sika Fawn: cute cream forehead spots
    float sp = disc(vec2(x - .22, p.y - 2.06), .075);
    sp += disc(vec2(x - .48, p.y - 1.94), .055);
    c = mix(c, vec3(1., .96, .88), sat(sp) * .85);
  }
  if (paint == 1 && modelId == 126 && p.z > .0) {
    // Jinan Koi: lucky cream-white calico patch
    float koiP = mask(oval(vec2(p.x - .46, p.y - 1.76), vec2(.44, .34)));
    c = mix(c, vec3(1., .99, .96), koiP * .88);
  }
  if (paint == 21) {
    // Kunming Yunnan Mushroom cap: iconic white polka dots!
    float lat = asin(clamp(u.y, -1., 1.)) * 2.4;
    float lon = atan(u.x, u.z) * 1.9 + .5 * mod(floor(lat), 2.);
    vec2 q = fract(vec2(lon, lat)) - .5;
    c = mix(c, vec3(1., .98, .94), disc(q, .22) * smoothstep(-.15, .15, u.y));
  }
  return c;
}

vec3 face(vec3 c, vec3 p) {
  vec2 q = vec2(abs(p.x), p.y);
  float k = sign(p.x);
  float closed = max(blink, smoothstep(.16, .59, smile));
  vec2 ep = (q - eye.xy) / eye.z;
  float eyeH = (1. - closed) * 1.095;
  float eyeRad = (modelId == 16 || modelId == 18) ? .72 : .91;
  vec2 cp = vec2(ep.x * k, ep.y) - look * .12;
  float lid = 1. - smoothstep(.58, .91, closed);

  // Cheek blush (customized for Pikachu red cheeks, omitted for Totoro, Hello Kitty, Snoopy & real Garlic Bird)
  vec2 b = vec2(q.x - eye.x - .174, q.y - eye.y + .177);
  if (modelId == 8) {
    vec2 pb = vec2(q.x - eye.x - .26, q.y - eye.y + .22);
    c = mix(c, vec3(1., .22, .19), disc(pb, .175) * .96);
  } else if (modelId != 11 && modelId != 16 && modelId != 18 && modelId != 100) {
    float blushScale = modelId == 10 ? (.22 + .45 * smile) : (.73 + .19 * smile);
    float cheek = length(b / vec2(.191, .099));
    c = mix(c, vec3(1., .438, .53), blushScale * exp(-.69 * cheek * cheek));
    vec2 bp = b;
    bp.x = abs(b.x + .29 * b.y) - .04;
    c = mix(c, vec3(.933, .316, .406), roundLine(bp, vec2(0., -.021), vec2(0., .015), .012) * .66 * step(.3, blushScale));
  }

  // Eyes rendering
  vec2 cur = vec2(cp.x, cp.y / max(.13, eyeH));
  float d = length(cur / vec2(eyeRad, 1.));
  if (modelId == 11 || modelId == 101 || modelId == 103 || modelId == 108 || modelId == 134) {
    // White-sclera cartoon eyes (Totoro, Chengdu Panda, Lanzhou Green Horse, Changsha Tofu, Lhasa Yak)
    float sclera = mask(d - 1.15) * lid;
    c = mix(c, vec3(.32, .34, .37), mask(d - 1.24) * lid * .7);
    c = mix(c, vec3(.99, .99, .97), sclera);
    vec2 pOff = modelId == 103 ? vec2(-k * .22, .12) : vec2(0.);
    float pupil = disc(cur - look * .18 - pOff, modelId == 103 ? .38 : .48);
    float glint = disc(cur - pOff - vec2(-.14, .18), .16);
    vec3 eyeCol = mix(vec3(.12, .11, .12), vec3(1.), glint);
    c = mix(c, eyeCol, pupil * lid);
  } else if (modelId == 131) {
    // Xining Deadpan Tibetan Fox: iconic flat-top half-lidded eyes!
    float halfCut = mask(cur.y - .18);
    float sclera = mask(d - 1.08) * halfCut * lid;
    c = mix(c, vec3(.99, .98, .95), sclera);
    c = mix(c, vec3(.14, .12, .12), disc(cur - look * .16 - vec2(0., -.08), .36) * halfCut * lid);
    c = mix(c, ink, roundLine(cur, vec2(-1.1, .20), vec2(1.1, .20), .12) * lid);
  } else if (modelId == 16 || modelId == 18 || modelId == 100) {
    // Hello Kitty, Snoopy & Wuhan Garlic Bird: glossy jet-black safety-bead eyes with crisp specular dot!
    vec3 beadEye = vec3(.07, .06, .07);
    beadEye = mix(beadEye, vec3(1.), disc(cur - vec2(-.24, .34), .22) * .92);
    beadEye = mix(beadEye, vec3(1.), disc(cur - vec2(.24, -.18), .09) * .55);
    c = mix(c, beadEye, mask(d - 1.) * lid);
  } else {
    // Glossy dark chocolate eyes. All highlights follow the attached face UVs.
    vec3 iris = mix(vec3(.171, .087, .077), vec3(.454, .241, .154), .17 + .74 * smoothstep(.15, 1., -cur.y));
    iris += vec3(.171, .094, .052) * bell((d - .81) * 9.) * smoothstep(.25, .82, -cur.y);
    float spec = disc(cur - vec2(-.273, .366), .227);
    spec += disc(cur - vec2(.283, .116), .092) * .9;
    iris = mix(iris, vec3(1., .985, .95), sat(spec));
    c = mix(c, vec3(.565, .24, .175), .19 * bell((d - 1.02) * 4.1) * lid);
    c = mix(c, iris, mask(d - 1.) * lid);
  }

  // Happy/blink closed eyelid arch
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
  } else if (modelId == 4) {
    float o = oval(m, vec2(.124, .113 + stretch * .041));
    c = mix(c, vec3(.895, .415, .519), mask(o));
    c = mix(c, vec3(.49, .19, .294), mask(o + .059));
  } else if (modelId == 5 || modelId == 9 || modelId == 14) {
    // Anime girl face: curved upper lashes, cute nose dot, coral-pink smile
    vec2 lashP = vec2(cp.x, cp.y - (1.06 - .32 * cp.x * cp.x));
    float lash = mask(abs(lashP.y) - .1) * mask(abs(cp.x) - 1.02) * lid;
    c = mix(c, ink, lash * .88);
    c = mix(c, vec3(.86, .58, .54), disc(m - vec2(0., -.02), .015) * .45);
    vec2 sm = m - vec2(0., -.15);
    float openH = .018 + .055 * joy;
    float lip = ellipse(sm, vec2(.092 + .018 * joy, openH));
    c = mix(c, vec3(.93, .42, .51), lip * (.75 + .25 * joy));
    float innerM = ellipse(sm - vec2(0., -.01), vec2(.066, openH * .65));
    c = mix(c, vec3(.65, .21, .28), innerM * joy * .85);
    float smileArc = mask(abs(length(sm - vec2(0., .12)) - .145) - .013) * mask(sm.y - .015) * mask(abs(sm.x) - .102);
    c = mix(c, vec3(.58, .24, .26), smileArc * (1. - joy * .65));
  } else if (modelId == 6) {
    // Chiikawa: tiny curved eyebrows + cute soft w-mouth
    vec2 browP = vec2(ep.x, ep.y - (1.58 - .16 * ep.x * ep.x));
    float brow = mask(abs(browP.y) - .09) * mask(abs(ep.x) - .55);
    c = mix(c, ink, brow * .78);
    float w = .088;
    float curve = length(vec2(m.x - w, m.y + .035));
    float smileLine = mask(abs(curve - w) - .018) * mask(m.y + .046);
    smileLine = max(smileLine, disc(m - vec2(2. * w, -.052), .017));
    c = mix(c, ink, smileLine);
    float openM = ellipse(m - vec2(0., -.115), vec2(.065, .035 + .055 * joy)) * mask(w - curve) * mask(m.y + .044);
    c = mix(c, vec3(.96, .52, .60), openM * joy);
  } else if (modelId == 7) {
    // Labubu: cheeky brows + tiny nose + iconic wide 9-tooth mischievous jagged grin!
    vec2 browP = vec2(ep.x, ep.y - (1.42 + .18 * ep.x));
    c = mix(c, ink, mask(abs(browP.y) - .10) * mask(abs(ep.x) - .78) * .82);
    c = mix(c, vec3(.45, .24, .18), ellipse(m - vec2(0., .03), vec2(.052, .034)));
    // Wide curved smile line
    vec2 gm = vec2(p.x, p.y - eye.y + .22);
    float arcY = .16 * (gm.x * gm.x) / (.46 * .46) - .05;
    float grinSpan = mask(abs(gm.x) - .46);
    float grinLine = mask(abs(gm.y - arcY) - .018) * grinSpan;
    // 9 sharp white triangular teeth hanging cleanly along the smile arc
    float toothWave = abs(fract(gm.x * 10.5 + .5) - .5) * 2.;
    float toothTip = arcY - .075 * (1. - toothWave * .85);
    float toothMask = mask(gm.y - arcY) * mask(toothTip - gm.y) * mask(abs(gm.x) - .41);
    float toothBorder = mask(abs(gm.y - toothTip) - .011) * mask(abs(gm.x) - .42);
    c = mix(c, vec3(1., .99, .97), toothMask);
    c = mix(c, ink, sat(grinLine + toothBorder * .85));
  } else if (modelId == 8) {
    // Pikachu: tiny dark triangle nose + classic w-smile
    vec2 n = m - vec2(0., .02);
    n.x *= 1. + sat(-n.y * 14.) * .65;
    c = mix(c, ink, ellipse(n, vec2(.045, .028)));
    float w = .105;
    float curve = length(vec2(m.x - w, m.y + .065));
    float openM = ellipse(m - vec2(0., -.165), vec2(.085, .048 + .07 * joy)) * mask(w - curve) * mask(m.y + .07);
    c = mix(c, vec3(.86, .28, .32), openM * (.45 + .55 * joy));
    float smileLine = mask(abs(curve - w) - .019) * mask(m.y + .075);
    smileLine = max(smileLine, disc(m - vec2(2. * w, -.08), .018));
    c = mix(c, ink, smileLine);
  } else if (modelId == 10) {
    // Luffy: energetic brows + scar with 2 stitches under left eye + wide beaming D-grin
    vec2 browP = vec2(ep.x, ep.y - (1.42 + .1 * ep.x));
    c = mix(c, ink, mask(abs(browP.y) - .11) * mask(abs(ep.x) - .85) * .88);
    if (p.x > 0.) {
      // Iconic curved scar under left eye
      vec2 sc = vec2(p.x - eye.x, p.y - eye.y + .195);
      float scarCurve = mask(abs(sc.y + .18 * sc.x * sc.x) - .012) * mask(abs(sc.x) - .12);
      float st1 = roundLine(sc, vec2(-.045, -.035), vec2(-.045, .028), .009);
      float st2 = roundLine(sc, vec2(.045, -.035), vec2(.045, .028), .009);
      c = mix(c, vec3(.42, .20, .18), sat(scarCurve + st1 + st2) * .88);
    }
    vec2 gm = m - vec2(0., -.16);
    float grinD = oval(gm, vec2(.24, .095 + .035 * joy));
    float upperCut = mask(-gm.y - .015);
    float mouthFill = mask(grinD) * upperCut;
    c = mix(c, vec3(1., .99, .97), mouthFill);
    float outline = max(
      mask(abs(grinD) - .016) * upperCut,
      roundLine(gm, vec2(0., -.015), vec2(.235, -.015), .016)
    );
    c = mix(c, ink, outline);
  } else if (modelId == 11) {
    // Totoro: dark grey oval nose + 3 long whiskers per side + gentle wide smile
    c = mix(c, vec3(.22, .23, .25), ellipse(m - vec2(0., .04), vec2(.11, .052)));
    vec2 sm = m - vec2(0., -.14);
    float arc = mask(abs(length(sm - vec2(0., .32)) - .36) - .018) * mask(sm.y + .01) * mask(abs(sm.x) - .26);
    c = mix(c, vec3(.24, .25, .27), arc);
    vec2 wq = vec2(q.x - .96, q.y - eye.y + .16);
    float wh = roundLine(wq, vec2(-.18, .08), vec2(.24, .14), .014);
    wh += roundLine(wq, vec2(-.18, .0), vec2(.26, -.01), .014);
    wh += roundLine(wq, vec2(-.16, -.08), vec2(.22, -.15), .014);
    c = mix(c, vec3(.24, .25, .27), sat(wh) * .88);
  } else if (modelId == 12) {
    // Maruko: cheerful bright wide U-smile
    vec2 sm = m - vec2(0., -.14);
    float uMouth = mask(oval(sm, vec2(.14, .075 + .04 * joy))) * mask(-sm.y);
    c = mix(c, vec3(.88, .32, .38), uMouth);
    float smileArc = mask(abs(oval(sm, vec2(.14, .075 + .04 * joy))) - .014) * mask(-sm.y);
    smileArc = max(smileArc, roundLine(sm, vec2(0., .0), vec2(.14, .0), .014));
    c = mix(c, ink, smileArc);
  } else if (modelId == 13) {
    // Betty Boop: dramatic eyelashes + thin high arched brows + bright red heart lips!
    vec2 lashP = vec2(cp.x, cp.y - (1.06 - .30 * cp.x * cp.x));
    float lash = mask(abs(lashP.y) - .14) * mask(abs(cp.x) - 1.12) * lid;
    c = mix(c, vec3(.12, .10, .12), lash * .95);
    vec2 browP = vec2(ep.x, ep.y - (1.68 - .28 * ep.x * ep.x));
    c = mix(c, vec3(.16, .13, .14), mask(abs(browP.y) - .065) * mask(abs(ep.x) - .78) * .85);
    vec2 lm = m - vec2(0., -.165);
    float topLobe = disc(vec2(abs(lm.x) - .042, lm.y - .022), .048);
    float botLip = ellipse(lm - vec2(0., -.022), vec2(.072, .048 + .025 * joy));
    c = mix(c, vec3(.92, .12, .22), sat(topLobe + botLip));
    c = mix(c, vec3(1., .75, .78), disc(lm - vec2(-.025, -.028), .016) * .65);
  } else if (modelId == 15) {
    // Boa Hancock: elegant winged eyelashes + confident brows + ruby red lips
    vec2 lashP = vec2(cp.x, cp.y - (1.06 - .28 * cp.x * cp.x));
    float lash = mask(abs(lashP.y) - .12) * mask(abs(cp.x) - 1.1) * lid;
    c = mix(c, vec3(.12, .10, .12), lash * .94);
    vec2 browP = vec2(ep.x, ep.y - (1.56 - .16 * ep.x));
    c = mix(c, vec3(.16, .14, .16), mask(abs(browP.y) - .07) * mask(abs(ep.x) - .85) * .82);
    c = mix(c, vec3(.84, .56, .52), disc(m - vec2(0., -.02), .014) * .42);
    vec2 lm = m - vec2(0., -.16);
    float lip = ellipse(lm, vec2(.096, .034 + .035 * joy));
    c = mix(c, vec3(.86, .16, .28), lip * .92);
    c = mix(c, vec3(1., .78, .82), ellipse(lm - vec2(0., -.012), vec2(.032, .01)) * .65);
  } else if (modelId == 16) {
    // Hello Kitty: bright yellow oval nose + 3 crisp black whiskers per side + NO mouth!
    vec2 n = m - vec2(0., -.04);
    c = mix(c, vec3(.22, .15, .10), ellipse(n, vec2(.118, .082)));
    c = mix(c, vec3(1., .84, .18), ellipse(n, vec2(.098, .064)));
    vec2 wq = vec2(q.x - .96, q.y - eye.y + .06);
    float wh = roundLine(wq, vec2(-.14, .11), vec2(.24, .16), .019);
    wh += roundLine(wq, vec2(-.14, .0), vec2(.26, -.01), .019);
    wh += roundLine(wq, vec2(-.13, -.11), vec2(.23, -.17), .019);
    c = mix(c, vec3(.14, .12, .13), sat(wh));
  } else if (modelId == 18) {
    // Snoopy classic little curved Peanuts eyebrows above eyes (mouth is painted on muzzle!)
    vec2 browP = vec2(ep.x, ep.y - (1.68 - .24 * ep.x * ep.x));
    float brow = mask(abs(browP.y) - .11) * mask(abs(ep.x) - .68);
    c = mix(c, vec3(.12, .11, .13), brow * .92);
  } else if (modelId >= 100 && modelId <= 136) {
    // City mascots: beak birds (100,104,105,110,114) have 3D beaks; others get joyful cute smiles!
    if (modelId != 100 && modelId != 104 && modelId != 105 && modelId != 110 && modelId != 114) {
      vec3 lineInk = (modelId == 108 || modelId == 134) ? vec3(1., .96, .92) : ink;
      if (modelId == 103) {
        // Lanzhou goofy Green Horse big toothy grin!
        vec2 gm = m - vec2(0., -.14);
        float grinD = oval(gm, vec2(.24, .09 + .04 * joy));
        c = mix(c, vec3(1., .99, .96), mask(grinD) * mask(-gm.y - .01));
        c = mix(c, ink, mask(abs(grinD) - .018) * mask(-gm.y - .01));
      } else if (modelId == 131) {
        // Xining Deadpan Tibetan Fox straight smirk
        c = mix(c, ink, roundLine(m, vec2(0., -.14), vec2(.16, -.13), .017));
      } else {
        float w = .09;
        float curve = length(vec2(m.x - w, m.y + .05));
        float openM = ellipse(m - vec2(0., -.15), vec2(.085, .045 + .065 * joy)) * mask(w - curve) * mask(m.y + .055);
        c = mix(c, vec3(.96, .46, .54), openM * (.35 + .65 * joy));
        float smileLine = mask(abs(curve - w) - .019) * mask(m.y + .06);
        smileLine = max(smileLine, disc(m - vec2(2. * w, -.066), .018));
        c = mix(c, lineInk, smileLine);
      }
    }
  }

  return c;
}

vec3 larvaFace(vec3 c, vec3 p, bool isYellow) {
  vec2 center = isYellow ? vec2(.58, 1.56) : vec2(-.68, 1.24);
  vec2 lp = p.xy - center;
  float lx = abs(lp.x);
  float s = sign(lp.x);
  float closed = max(blink, smoothstep(.16, .59, smile));
  float lid = 1. - smoothstep(.58, .91, closed);
  float eyeH = max(.14, (1. - closed) * 1.05);

  // Huge bulging white cartoon eyes (iconic Larva googly pair!)
  vec2 eyeCenter = isYellow ? vec2(.22, .16) : vec2(.195, .14);
  float eyeR = isYellow ? .22 : .195;
  vec2 ep = vec2((lx - eyeCenter.x) * s, (lp.y - eyeCenter.y) / eyeH);
  float ed = length(ep) / eyeR;

  // Thin dark eye rim + bright white sclera
  c = mix(c, vec3(.24, .10, .08), mask(ed - 1.09) * lid * .85);
  c = mix(c, vec3(.995, .995, .98), mask(ed - 1.0) * lid);

  // Goofy tracking pupils + crisp white highlights
  vec2 pupilOff = look * .055 + (isYellow ? vec2(-s * .025, -.01) : vec2(-s * .018, .0));
  float pupilR = isYellow ? .072 : .076;
  vec2 pp = ep - pupilOff;
  c = mix(c, vec3(.09, .08, .09), disc(pp, pupilR) * lid);
  c = mix(c, vec3(1.), disc(pp - vec2(-.028, .032), .028) * lid);

  // Happy / blink squeezed shut eyelid arches
  float happy = sin(smile * 1.56);
  float archY = eyeCenter.y + happy * (.055 - 1.4 * pow(lx - eyeCenter.x, 2.));
  vec2 clp = vec2(max(0., abs(lx - eyeCenter.x) - eyeR * .72), lp.y - archY);
  c = mix(c, vec3(.28, .11, .09), mask(length(clp) - .028) * smoothstep(.36, .85, closed));

  // Eyebrows: mischievous slanted brows on Red, playful raised brows on Yellow
  if (!isYellow) {
    float browY = eyeCenter.y + eyeR + .02 + (lx - eyeCenter.x) * .28;
    float brow = mask(abs(lp.y - browY) - .022) * mask(abs(lx - eyeCenter.x) - .17);
    c = mix(c, vec3(.45, .07, .06), brow * .92);
  } else {
    float browY = eyeCenter.y + eyeR + .045 - .4 * pow(lx - eyeCenter.x, 2.);
    float brow = mask(abs(lp.y - browY) - .018) * mask(abs(lx - eyeCenter.x) - .15);
    c = mix(c, vec3(.65, .40, .08), brow * .78);
  }

  // Hilarious wide open cartoon mouth with teeth & pink tongue!
  vec2 mp = lp - vec2(0., isYellow ? -.27 : -.24);
  vec2 mRad = isYellow ? vec2(.34, .19 + .08 * joy) : vec2(.33, .17 + .075 * joy);
  float md = oval(mp, mRad);
  float mFill = mask(md);
  float mRim = mask(abs(md) - .02);
  c = mix(c, vec3(.38, .06, .10), mFill);

  // Bright pink tongue inside lower mouth (Yellow sticks tongue out playfully!)
  vec2 tonguePos = isYellow ? vec2(.11, -.13 - .03 * joy) : vec2(0., -.11 - .02 * joy);
  vec2 tongueRad = isYellow ? vec2(.14, .12 + .03 * joy) : vec2(.19, .095);
  float tongue = ellipse(mp - tonguePos, tongueRad);
  float tongueArea = isYellow ? sat(tongue * (mFill + mask(mp.y + .06))) : tongue * mFill;
  c = mix(c, vec3(1., .44, .56), tongueArea);

  // Crisp white cartoon upper teeth row
  float teeth = mFill * mask((mRad.y - .078) - mp.y) * mask(abs(mp.x) - mRad.x * .82);
  c = mix(c, vec3(1., .99, .96), teeth);
  // Subtle tooth divider ticks
  float toothTick = mask(abs(fract(mp.x * 7.5 + .5) - .5) - .04) * teeth;
  c = mix(c, vec3(.75, .68, .66), toothTick * .45);

  c = mix(c, vec3(.28, .07, .07), mRim * .88);
  return c;
}

void main() {
  vec3 n = normalize(vN);
  vec3 albedo = colorize(baseColor, vRest, vUnit);

  // Silky smooth combed plush undercoat (zero blocky pixel noise, matches 24-shell outer fur!)
  if (plush > .5) {
    vec3 w = pow(abs(normalize(vUnit)), vec3(4.));
    w /= max(.0001, w.x + w.y + w.z);
    float tuft = sin(vRest.x * 7.5 + sin(vRest.y * 8.2 + vRest.z * 6.4)) * cos(vRest.y * 7.2 - vRest.z * 6.8);
    // Smooth combed silk micro-ridges along 2D tangent planes
    float rx = sin(vRest.z * 115. + tuft * 3.5) * cos(vRest.y * 34. + tuft * 1.4);
    float ry = sin(vRest.x * 115. + tuft * 3.5) * cos(vRest.z * 34. + tuft * 1.4);
    float rz = sin(vRest.x * 115. + tuft * 3.5) * cos(vRest.y * 34. + tuft * 1.4);
    float silkRidge = (rx * w.x + ry * w.y + rz * w.z) * .045;
    float softTuft = tuft * .04;
    albedo = clamp(albedo * (.94 + silkRidge + softTuft), 0., 1.);
  }

  float key = dot(n, normalize(vec3(-.66, .84, .68)));
  float light = smoothstep(-.88, 1.11, key);
  float soft = 1. - light;
  vec3 shadow = mix(vec3(.767, .606, .648), vec3(.77, .68, .75), plush);
  vec3 c = albedo * mix(shadow, vec3(1.016, 1.015, 1.006), light);
  c += vec3(.058, .019, .007) * soft;

  float edge = pow(1. - sat(n.z), mix(2., 1.45, plush));
  float bounced = smoothstep(.35, .97, -n.y);
  c += vec3(.097, .071, .052) * bounced;
  vec3 velvetRim = mix(vec3(.128, .116, .12), mix(albedo, vec3(1., .98, .96), .52) * .30, plush);
  c += velvetRim * edge * (.52 + .48 * light);
  c += vec3(.072, .051, .039) * smoothstep(.61, .939, n.x) * smoothstep(-.6, .64, n.y);

  // Studio rubber gloss (silicone mode) vs soft matte plush wool sheen (plush mode)
  float rubber = 1. - plush;
  vec3 halfV = normalize(vec3(-.43, .58, 1.05));
  float glossy = max(0., dot(n, halfV));
  c += vec3(.125, .124, .105) * pow(glossy, 18.) * mix(1., .22, plush);
  c += vec3(.094, .086, .082) * pow(glossy, 116.) * rubber;

  vec2 panel = vec2(n.x * .83 + n.y * .558, -n.x * .558 + n.y * .83);
  float gloss = oval(panel - vec2(-.156, .711), vec2(.169, .056));
  c += vec3(.184, .203, .222) * (1. - smoothstep(-.036, .051, gloss)) * smoothstep(.23, .65, n.z) * rubber;

  float aos = vAO * (1. - .129 * exp(-max(0., vWorld.y) * 9.5));
  c *= mix(vec3(.266, .074, .125), vec3(1.), aos);

  float pores = fract(sin(dot(gl_FragCoord.xy, vec2(12.431, 72.217))) * 4328.545);
  c += (pores - .5) * mix(.014, .024, plush);

  if (modelId == 17 && (paint == 1 || paint == 17) && vRest.z > .20) {
    c = larvaFace(c, vRest, paint == 17);
  } else if (paint == 1 && vRest.z > .23) {
    c = face(c, vRest);
  }
  gl_FragColor = vec4(c, 1.);
}
