varying vec2 st;

void main() {
  st = uv;
  gl_Position = vec4(position, 1.);
}
