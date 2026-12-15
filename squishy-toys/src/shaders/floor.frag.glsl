uniform vec2 res;
uniform sampler2D contact;
uniform vec4 marks[12];
varying vec3 wp;

float sat(float x) { return clamp(x, 0., 1.); }

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = (uv - .5) * vec2(res.x / res.y, 1.);

  // 「想你捏」Cloud Sky-Blue × Soft Lavender × Warm Vanilla Cream theme
  float softness = exp(-dot(p * vec2(.88, 1.22), p * vec2(.88, 1.22)) * 3.4);
  vec3 skyBottom = vec3(.835, .918, 1.);       // soft pastel cloud blue
  vec3 lavenderTop = vec3(.918, .886, 1.);     // dreamy soft lavender
  vec3 creamGlow = vec3(1., .972, .945);       // warm vanilla cream spotlight

  vec3 bg = mix(skyBottom, lavenderTop, uv.y * .92);
  bg = mix(bg, creamGlow, softness * .74);

  // Subtle diagonal macaron polka-diamond knit pattern
  vec2 fabric = mat2(.866, .5, -.5, .866) * p * 12.5 / (1.0 - .18 * uv.y);
  vec2 cell = fract(fabric) - .5;
  float dotPat = 1. - smoothstep(.11, .16, length(cell));
  float diamond = smoothstep(.92, .99, abs(cos(3.14159265 * fabric.x) * cos(3.14159265 * fabric.y)));
  bg = mix(bg, vec3(1., .995, 1.), (.15 - .07 * softness) * (dotPat * .65 + diamond * .35));

  // Fine soft felt weave & paper grain
  bg += vec3(.009, .010, .014) * cos(fabric.x * 3.14159 * 22.) * cos(fabric.y * 3.14159 * 22.);
  float paper = fract(sin(dot(gl_FragCoord.xy, vec2(47.13, 91.217))) * 10786.545);
  bg += .014 * (paper - .5);

  // Floating decor soft shadows (cool lavender-blue shadow)
  for (int i = 0; i < 12; i++) {
    vec4 mark = marks[i];
    vec2 q = (gl_FragCoord.xy - mark.xy) / max(1., mark.z);
    float d = dot(q, q);
    bg -= vec3(.145, .135, .075) * mark.w * exp(-2.5 * d);
  }

  // Toy multi-band soft contact shadow
  vec2 st = wp.xz / 10. + .5;
  vec3 s = vec3(
    texture2D(contact, st).r,
    texture2D(contact, st + vec2(-.006, -.008)).g,
    texture2D(contact, st + vec2(-.016, -.024)).b
  );
  float v = s.x * .41 + s.y * .31 + s.z * .20;
  bg = mix(bg, vec3(.39, .38, .58), v);

  gl_FragColor = vec4(bg, 1.);
}
