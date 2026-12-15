uniform vec2 res;
uniform sampler2D contact;
uniform vec4 marks[12];
varying vec3 wp;

float sat(float x) { return clamp(x, 0., 1.); }

void main() {
  // Pure transparent shadow catcher so the HD illustrated city scenic backdrop shines right through!
  float markShadow = 0.;
  for (int i = 0; i < 12; i++) {
    vec4 mark = marks[i];
    vec2 q = (gl_FragCoord.xy - mark.xy) / max(1., mark.z);
    float d = dot(q, q);
    markShadow += mark.w * exp(-2.5 * d) * .22;
  }

  vec2 st = wp.xz / 10. + .5;
  vec3 s = vec3(
    texture2D(contact, st).r,
    texture2D(contact, st + vec2(-.006, -.008)).g,
    texture2D(contact, st + vec2(-.016, -.024)).b
  );
  float contactAlpha = s.x * .44 + s.y * .32 + s.z * .20;
  float alpha = sat(contactAlpha * .68 + markShadow);
  if (alpha < .004) discard;

  vec3 shadowCol = vec3(.29, .30, .48);
  gl_FragColor = vec4(shadowCol, alpha);
}
