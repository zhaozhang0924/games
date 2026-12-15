attribute vec3 rest;
attribute vec3 unit;
attribute float ao;

uniform float shellFrac;
uniform float furLength;

varying vec3 vN, vUnit, vRest, vWorld;
varying vec3 vTangent;
varying float vAO;
varying float vClump;

void main() {
  float dent = max(0., dot(rest - position, normal) - .108);
  vAO = ao * (1. - smoothstep(.0, .77, dent) * .31);
  vUnit = unit;
  vRest = rest;

  // Smooth organic combing flow tangent along the surface (flows gently downward + radial tuft swirl)
  vec3 swirl = sin(rest * 5.2 + vec3(.4, 1.7, 3.1)) * cos(rest.yzx * 4.6 + vec3(2.1, .6, 4.3));
  vClump = .5 + .5 * clamp(dot(swirl, vec3(.45, .45, .45)), -1., 1.);

  vec3 downFlow = vec3(swirl.x * .34, -1.0 + swirl.y * .18, swirl.z * .34);
  vec3 tangent = downFlow - normal * dot(downFlow, normal);
  float tLen = length(tangent);
  tangent = tLen > .001 ? tangent / tLen : vec3(0., -1., 0.);

  // Curved silky extrusion: straight out at root, gracefully combed & drooping at tips
  float bend = shellFrac * shellFrac;
  float h = shellFrac * furLength * (.90 + .22 * vClump);
  vec3 pos = position + normal * h + tangent * (furLength * .34 * bend);

  vWorld = (modelMatrix * vec4(pos, 1.)).xyz;
  vN = normalMatrix * normal;
  vTangent = normalize(normalMatrix * tangent);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
}
