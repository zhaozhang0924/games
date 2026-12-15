uniform vec2 res;
uniform sampler2D contact;
uniform vec4 marks[12];
varying vec3 wp;

float sat(float x) { return clamp(x, 0., 1.); }
float stripe(float v) { return smoothstep(-.067, .067, cos(3.14159265 * v)); }

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = (uv - .5) * vec2(res.x / res.y, 1.);
  float softness = exp(-dot(p * vec2(.92, 1.28), p * vec2(.92, 1.28)) * 4.);

  vec3 pink = mix(vec3(1., .772, .814), vec3(1., .893, .869), uv.y * .83);
  pink = mix(pink, vec3(1., .928, .865), softness * .68);

  vec2 fabric = mat2(.994, .109, -.109, .994) * p * 14.5 / (1.0 - .2 * uv.y);
  float grid = stripe(fabric.x) + stripe(fabric.y);
  pink = mix(pink, vec3(1., .989, .955), (.142 - .068 * softness) * grid);
  pink += vec3(.014, .009, .005) * cos(fabric.x * 3.14159 * 26.) * cos(fabric.y * 3.14159 * 26.);

  float paper = fract(sin(dot(gl_FragCoord.xy, vec2(47.13, 91.217))) * 10786.545);
  pink += .016 * (paper - .5);

  for (int i = 0; i < 12; i++) {
    vec4 mark = marks[i];
    vec2 q = (gl_FragCoord.xy - mark.xy) / max(1., mark.z);
    float d = dot(q, q);
    pink -= vec3(.135, .245, .197) * mark.w * exp(-2.5 * d);
  }

  vec2 st = wp.xz / 10. + .5;
  vec3 s = vec3(
    texture2D(contact, st).r,
    texture2D(contact, st + vec2(-.006, -.008)).g,
    texture2D(contact, st + vec2(-.016, -.024)).b
  );
  float v = s.x * .435 + s.y * .326 + s.z * .206;
  pink = mix(pink, vec3(.61, .256, .271), v);

  gl_FragColor = vec4(pink, 1.);
}
