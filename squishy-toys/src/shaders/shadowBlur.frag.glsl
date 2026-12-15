varying vec2 st;
uniform vec2 axis;
uniform sampler2D src;

void main() {
  vec3 sum = texture2D(src, st).rgb;
  float norm = 1.;
  for (int i = 1; i <= 10; i++) {
    vec2 v = axis * float(i);
    float a = exp(-.04 * float(i * i));
    sum.r += a * (texture2D(src, st + v * .45).r + texture2D(src, st - v * .45).r);
    sum.g += a * (texture2D(src, st + v * 1.65).g + texture2D(src, st - v * 1.65).g);
    sum.b += a * (texture2D(src, st + v * 3.9).b + texture2D(src, st - v * 3.9).b);
    norm += a * 2.;
  }
  gl_FragColor = vec4(sum / norm, 1.);
}
