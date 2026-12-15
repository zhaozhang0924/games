attribute vec3 rest;
attribute vec3 unit;
attribute float ao;

uniform float shellFrac;
uniform float furLength;

varying vec3 vN, vUnit, vRest, vWorld;
varying float vAO;
varying float vClump;

void main() {
  float dent = max(0., dot(rest - position, normal) - .108);
  vAO = ao * (1. - smoothstep(.0, .77, dent) * .31);
  vUnit = unit;
  vRest = rest;

  // Smooth low-frequency tuft clumping & natural plush combing swirl
  vec3 cWave = sin(rest * 7.5 + vec3(0., 2.1, 4.2)) * cos(rest.yzx * 6.2 + vec3(1.3, 3.7, .5));
  vClump = .5 + .5 * clamp(dot(cWave, vec3(.45, .45, .45)), -1., 1.);

  // Non-linear shell height: dense roots, airy wispy tips with gentle gravity & swirl comb
  float curve = shellFrac * shellFrac;
  float h = shellFrac * furLength * (.86 + .28 * vClump);
  vec3 comb = vec3(cWave.x * .018, -.026 + cWave.y * .010, cWave.z * .016) * curve;
  vec3 pos = position + normal * h + comb;

  vWorld = (modelMatrix * vec4(pos, 1.)).xyz;
  vN = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
}
