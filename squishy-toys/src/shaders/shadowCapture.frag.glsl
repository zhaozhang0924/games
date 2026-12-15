varying vec3 wp;

void main() {
  float height = max(.0, wp.y);
  gl_FragColor = vec4(exp(-height * 7.8), exp(-height * 2.7), exp(-height * .78), 1.);
}
