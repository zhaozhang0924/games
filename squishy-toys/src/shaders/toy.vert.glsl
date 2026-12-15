attribute vec3 rest;
attribute vec3 unit;
attribute float ao;

varying vec3 vN, vUnit, vRest, vWorld;
varying float vAO;

void main() {
  float dent = max(0., dot(rest - position, normal) - .108);
  vAO = ao * (1. - smoothstep(.0, .77, dent) * .31);
  vUnit = unit;
  vRest = rest;
  vWorld = (modelMatrix * vec4(position, 1.)).xyz;
  vN = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}
