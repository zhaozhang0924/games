attribute vec3 rest;
attribute vec3 unit;
attribute float ao;

uniform float shellFrac;
uniform float furLength;

varying vec3 vN, vUnit, vRest, vWorld;
varying float vAO;

void main() {
  float dent = max(0., dot(rest - position, normal) - .108);
  vAO = ao * (1. - smoothstep(.0, .77, dent) * .31);
  vUnit = unit;
  vRest = rest;

  // Extrude fur shell gently along deformed surface normal with subtle plush gravity droop
  float h = shellFrac * furLength;
  vec3 offset = normal * h - vec3(0., .014 * shellFrac * shellFrac, 0.);
  vec3 pos = position + offset;

  vWorld = (modelMatrix * vec4(pos, 1.)).xyz;
  vN = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
}
