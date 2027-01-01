import * as THREE from 'three'
import { flakeTex, grainTex, weaveTex } from './textures'

/* Standard and physical materials with procedural detail laid on in object space, because most of the car's geometry
   has no useful texture coordinates. Cloning keeps the detail, so highlighted and cut-away copies match. */
export interface Surface {
  kind?: 'grain' | 'paint' | 'glass'
  map?: THREE.Texture
  /** width of one texture tile, metres */ tile?: number
  bump?: number
  /** how far roughness and colour wander with the pattern */ rough?: number; tint?: number
  /** colour drift over larger patches: tile width in metres, then amount */ macro?: [number, number]
  /** keep the pattern on the low tier too, for ground that would look bare without it */ always?: boolean
  /** seen from outside the car only, such as the floor steel: never lit as a cabin surface, though it lies within the cabin's bounds */ outside?: boolean
  /** seen from inside the car only, such as the carpet: always lit as a cabin surface, also where it reaches past those bounds beside the wheels */ inside?: boolean
}
/** 1 with fine detail, 0 for the low tier. Shared by every patched material. */
export const detail = { value: 1 }
/** 1 while the camera is inside the cabin; World keeps it up to date. */
export const cabin = { value: 0 }

/** Reflected light rolls off to 1.3, under the bloom threshold, in every standard and physical material, so a softbox in the
    chrome stays a crisp white shape and only light sources glow: lamps, whose emission is left alone. */
export const GLOW_FROM = 1.5

/* The Neutral tone curve takes almost all of the weakest colour channel away below 0.08, to cancel the 4 percent sheen every
   surface has under a studio sky. Inside the car that goes wrong: black plastic lies entirely in that range, so it lost its
   shape, and a hint of blue skylight became navy, since only the weakest channel is cut in full. Surfaces inside the cabin
   therefore get the cut added back beforehand. It stops at the inside of the skins and glass, so bodywork,
   windows, wheels and engine bay look exactly as they do without it. */
/** A uniform value that every material shares: three clones the values of its built-in shaders for each material. */
class Shared extends THREE.Vector4 { override clone(): this { return this } }
/** Car x, z, cosine and sine of its yaw. World keeps it up to date. */
export const pose = new Shared(0, 0, 1, 0)
/** x: exposure. y: how far the cabin correction is on, 0 to 1. z: how much of the surrounding light comes in through the windows. */
/** Fourth number: 1 in the studio, 0 on the road. */
export const curve = new Shared(1, 0, 1, 0)
/** 0 the dark studio, 1 the calm light of a working view (Stage.tsx sets it). */
export const calm = { value: 0 }
/** Colour of the light at the side windows, looking a little down since the roof edge hides the upper sky; brightness 1. Worked out
 * from each surround by averaging its light on both sides, and kept here because looking it up for every pixel cost several ms. */
export const WINDOW = { studio: [1, 1, 1, 4.3], day: [0.93, 1.0, 1.16, 4.3], night: [1.16, 0.98, 0.89, 0.26] } as const
export const windowLight = new Shared(1, 1, 1, 0)
/** x: light in the boot, 1 with the tailgate up. y: how much the load cover shades it. z: how much of the key light gets indoors:
 * all of the sun, but none of the studio's, which has no beam and only left pale patches where it shone through the glass. */
export const boot = new Shared(1, 1, 1, 0)
/** Roof lamps, how bright each is, 0 to 1: x map lamp left, y map lamp right, z ceiling lamp. Set by interior/roof/lamps.ts. */
export const lamps = new Shared(0, 0, 0, 0)
export const CABIN = /* glsl */`
uniform float uFxSide; // 1 always indoors, -1 never, 0 goes by the place
uniform vec4 uFxPose, uFxCurve, uFxWindow, uFxBoot, uFxLamp; uniform float uFxCalm;
vec3 fxCar( vec3 w ) { vec2 d = w.xz - uFxPose.xy; return vec3( d.x * uFxPose.z - d.y * uFxPose.w, w.y, abs( d.x * uFxPose.w + d.y * uFxPose.z ) ); }
vec3 fxCarAxes( vec3 v ) { return vec3( v.x * uFxPose.z - v.z * uFxPose.w, v.y, v.x * uFxPose.w + v.z * uFxPose.z ); }
// share of a face's view taken up by one window: middle c, facing m, area a. Big panes reach a little past the horizon of the face.
float fxPane( vec3 p, vec3 n, vec3 c, vec3 m, float a ) {
  vec3 d = c - p; float q = dot( d, d ); d *= inversesqrt( q ); float f = max( dot( n, d ) + 0.25, 0.0 ) / 1.25;
  return a * f * max( dot( d, m ), 0.0 ) / ( PI * q + a );
}
// windscreen, side windows and tailgate window, each lit from the point nearest along its length
float fxPanes( vec3 p, vec3 n ) {
  float z = clamp( p.z, -0.45, 0.45 ), x = clamp( p.x, -1.0, 0.45 );
  return fxPane( p, n, vec3( 0.72, 1.23, z ), vec3( 0.53, 0.85, 0.0 ), 0.9 ) + fxPane( p, n, vec3( -1.68, 1.22, z ), vec3( -0.95, 0.3, 0.0 ), 0.4 )
    + fxPane( p, n, vec3( x, 1.18, 0.7 ), vec3( 0.0, 0.25, 0.97 ), 0.5 ) + fxPane( p, n, vec3( x, 1.18, -0.7 ), vec3( 0.0, 0.25, -0.97 ), 0.5 );
}
float fxBand( float v, float lo, float hi, float w ) { return smoothstep( lo - w, lo + w, v ) - smoothstep( hi - w, hi + w, v ); }
// how much of a reflection falls on a window, blurred by roughness; the side windows show ground and walls as much as sky
float fxView( vec3 p, vec3 r, float rough ) {
  float b = 0.03 + 1.1 * rough * rough, k = 0.53 * r.x + 0.85 * r.y, sum = 0.0;
  if ( k > 0.02 ) { float t = max( 1.364 - 0.53 * p.x - 0.85 * p.y, 0.0 ) / k; vec3 h = p + r * t; float w = b * max( t, 0.15 ); sum += fxBand( h.y, 0.95, 1.42, w ) * fxBand( h.z, -0.6, 0.6, w ) * smoothstep( 0.02, 0.15, k ); }
  if ( abs( r.z ) > 0.02 ) { float t = max( 0.71 - p.z * sign( r.z ), 0.0 ) / abs( r.z ); vec3 h = p + r * t; float w = b * max( t, 0.15 ); sum += 0.5 * fxBand( h.y, 0.97, 1.36, w ) * fxBand( h.x, -1.35, 0.55, w ) * smoothstep( 0.02, 0.15, abs( r.z ) ); }
  if ( r.x < -0.02 ) { float t = max( p.x + 1.7, 0.0 ) / - r.x; vec3 h = p + r * t; float w = b * max( t, 0.15 ); sum += fxBand( h.y, 1.02, 1.36, w ) * fxBand( h.z, -0.5, 0.5, w ); }
  return min( sum, 1.0 );
}
// light from one roof lamp: straight down most, none upwards, and a little that has bounced off the trim beside it
float fxBulb( vec3 p, vec3 n, vec3 c ) {
  vec3 d = c - p; float q = dot( d, d ); d *= inversesqrt( q + 1e-5 );
  return max( dot( n, d ), 0.0 ) * smoothstep( 0.0, 0.7, d.y ) / ( q + 0.01 ) + 0.09 / ( q + 0.05 ) + 0.03;
}
float fxInside( vec3 w ) {
  vec3 q = fxCar( w );
  float wide = q.y < 0.64 && abs( abs( q.x ) - 1.21 ) < 0.37 ? 0.62 : 0.735; // narrower between the wheels
  float up = max( q.y - 0.95, 0.0 ), lean = max( q.y - 0.85, 0.0 ); // the pillars and screens lean in above the waist
  return uFxCurve.y * step( q.z, wide - lean * ( q.x > 0.3 ? 0.31 : 0.4 ) ) * step( 0.205, q.y ) * step( q.y, 1.512 ) * step( -1.75 + up * 0.5, q.x ) * step( q.x, 1.106 - up * 1.5 ); // the sound pad lies at exactly 1.100, the steel behind it at 1.112
}
vec3 fxUntoe( vec3 c ) {
  float m = max( min( c.r, min( c.g, c.b ) ) * uFxCurve.x, 0.0 );
  return c + ( m < 0.04 ? sqrt( m / 6.25 ) - m : 0.04 ) / uFxCurve.x;
}`
/* Skylight reaches the cabin through the glass, not from overhead: the surroundings are drawn without the car, so a tray facing
   up would see the zenith straight through the roof. Surfaces inside are therefore lit by the windows themselves, taken as flat
   bright panes: each face gets light by how much of them it can see, and reflects them where its reflection really meets one,
   softer the rougher it is. That is what makes undersides black, silver look like metal and the dash top shine towards the
   screen. The fourth number of WINDOW is how bright the panes are. EST: that level, the bounced light and the shade under the
   dash are fitted to the 5th, 50th and 95th percentile of brightness in areas of two photos of real cars. Under the load cover light comes in at the tailgate, so the
   seatback, which faces it, gets most, the floor less and the side walls little; fitted to photos of three cars, tailgate up. */
const INDOORS = /* glsl */`
vec3 fxWorld = cameraPosition - vViewPosition * mat3( viewMatrix );
#ifdef FX_SKIN
const float fxHome = 0.0; // body paint keeps its look, also in the door shuts
#else
float fxHome = uFxSide > 0.5 ? uFxCurve.y : uFxSide < -0.5 ? 0.0 : fxWorld.y > 0.27 || ( normal * mat3( viewMatrix ) ).y > -0.3 ? fxInside( fxWorld ) : 0.0;
#endif
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM ) && defined( STANDARD )
if ( fxHome > 0.0 ) {
  vec3 fxQ = fxCarAxes( fxWorld - vec3( uFxPose.x, 0.0, uFxPose.y ) ), fxLum = vec3( 0.2126, 0.7152, 0.0722 ), fxTone = uFxWindow.rgb;
  vec3 fxN = fxCarAxes( normal * mat3( viewMatrix ) ), fxR = fxCarAxes( reflect( - geometryViewDir, normal ) * mat3( viewMatrix ) );
  float fxZ = abs( fxQ.z ), fxL = uFxWindow.w;
  float fxHid = ( 1.0 - mix( 0.5, 0.88, smoothstep( 0.42, 0.6, fxQ.y ) ) * smoothstep( 0.45, 0.64, fxQ.x ) * smoothstep( 0.72, 0.62, fxQ.y ) ) // under the dash
    * ( 1.0 - 0.75 * smoothstep( 0.67, 0.72, fxZ ) * smoothstep( 0.66, 0.56, fxQ.y ) ) // door pockets
    * mix( 0.4, 1.0, smoothstep( 0.3, 0.62, fxQ.y ) ); // the floor sees little of the windows past the seats
  float fxFill = 0.05 * ( 0.55 + 0.45 * fxN.y ); // light that has bounced round the cabin first
  float fxFlat = fxL * ( fxPanes( fxQ, fxN ) + fxFill ) * fxHid;
  vec3 fxSoft = vec3( fxL * ( fxView( fxQ, fxR, material.roughness ) + mix( 0.015, 0.07, smoothstep( -0.1, 0.6, fxR.y ) ) ) * fxHid );
  float fxStow = uFxBoot.y * smoothstep( 1.005, 0.96, fxQ.y ) * smoothstep( 0.0, -0.04, fxQ.x + 0.9 + 0.41 * ( fxQ.y - 0.54 ) );
  float fxOld = dot( irradiance, fxLum ) * uFxCurve.z * 0.84 * ( 0.65 + 0.47 * ( 0.5 + 0.5 * fxN.y ) ) * uFxBoot.x * min( 0.11 + 0.55 * max( fxN.y, 0.0 ) + 0.85 * max( - fxN.x, 0.0 ), 1.0 );
  float fxKey = mix( 1.0, uFxBoot.z, fxHome ); reflectedLight.directDiffuse *= fxKey; reflectedLight.directSpecular *= fxKey;
  irradiance = mix( irradiance, fxTone * mix( fxFlat * PI, fxOld, fxStow ), fxHome );
  vec3 fxShut = mix( radiance, fxTone * dot( radiance, fxLum ), smoothstep( 0.25, 0.6, material.roughness ) ) * 0.84 * uFxCurve.z * uFxBoot.x * 0.3;
  // the mirror shows what is really there; everything else reflects the windows
  radiance = mix( radiance, mix( fxTone * fxSoft, fxShut, fxStow ), fxHome * smoothstep( 0.05, 0.1, material.roughness ) );
  // roof lamps. EST: level, set so that one 8 W bulb shows by day and lights the seats at night
  if ( uFxLamp.x + uFxLamp.y + uFxLamp.z > 0.0 ) irradiance += vec3( 1.0, 0.76, 0.5 ) * 0.55 * fxHid * fxHome * ( uFxLamp.x * fxBulb( fxQ, fxN, vec3( 0.232, 1.432, -0.045 ) )
    + uFxLamp.y * fxBulb( fxQ, fxN, vec3( 0.232, 1.432, 0.045 ) ) + uFxLamp.z * fxBulb( fxQ, fxN, vec3( -0.48, 1.49, 0.0 ) ) );
}
#endif`
const LIB = THREE.ShaderLib.physical
Object.assign(LIB.uniforms, { uFxSide: { value: 0 }, uFxPose: { value: pose }, uFxCurve: { value: curve }, uFxWindow: { value: windowLight }, uFxBoot: { value: boot }, uFxLamp: { value: lamps } })
if (!LIB.fragmentShader.includes('FX_LIMIT')) LIB.fragmentShader = LIB.fragmentShader.replace('void main() {', CABIN + '\nvoid main() {').replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + INDOORS).replace('#include <opaque_fragment>',
  `// FX_LIMIT
vec3 fxLit = outgoingLight - totalEmissiveRadiance; float fxTop = max( fxLit.r, max( fxLit.g, fxLit.b ) );
// a smooth shoulder on the brightest channel, so highlights roll off and keep their colour
float fxKnee = mix( 0.55, 0.7, uFxCurve.w ), fxRoom = mix( 0.75, 1.5, uFxCurve.w ); if ( fxTop > fxKnee ) fxLit *= ( fxKnee + fxRoom * ( 1.0 - exp( ( fxKnee - fxTop ) / fxRoom ) ) ) / fxTop;
outgoingLight = fxLit + totalEmissiveRadiance;
#ifdef OPAQUE
// in the dark studio black parts outside keep most of their own tone too, or tyres, sills and mesh sink into the floor
float fxLift = max( fxHome, 0.7 * uFxCurve.w ); if ( fxLift > 0.0 ) outgoingLight = mix( outgoingLight, fxUntoe( outgoingLight ), fxLift );
#endif
#include <opaque_fragment>`)

const VERT = 'varying vec3 vFxP; varying vec3 vFxN;\n#ifdef FX_BATCH\nvarying mat3 vFxM;\n#endif\n'
const PARS = /* glsl */`
varying vec3 vFxP; varying vec3 vFxN;
uniform mat3 normalMatrix;
// object space to view space; in a batch the part's own rotation is not in normalMatrix
#ifdef FX_BATCH
  varying mat3 vFxM;
  #define fxToView ( normalMatrix * vFxM )
#else
  #define fxToView normalMatrix
#endif
uniform sampler2D uFxMap; uniform vec4 uFx; uniform vec2 uFxMacro; uniform float uFxOn;
vec3 fxWeights() { vec3 w = abs( vFxN ) + 1e-4; w *= w; w *= w; return w / ( w.x + w.y + w.z ); }
// surface gradient in xyz of the first value, height and second pattern in the other
vec3 fxTri( sampler2D m, vec3 p, vec3 w, out vec2 hs ) {
  vec4 a = texture2D( m, p.zy ), b = texture2D( m, p.xz + 0.37 ), c = texture2D( m, p.xy + 0.71 );
  hs = a.ba * w.x + b.ba * w.y + c.ba * w.z;
  vec2 ga = a.rg * 2.0 - 1.0, gb = b.rg * 2.0 - 1.0, gc = c.rg * 2.0 - 1.0;
  return vec3( 0.0, ga.y, ga.x ) * w.x + vec3( gb.x, 0.0, gb.y ) * w.y + vec3( gc.x, gc.y, 0.0 ) * w.z;
}`
const GRAIN = /* glsl */`
if ( uFxOn > 0.5 ) {
  vec3 fxW = fxWeights(); vec2 fxH;
  vec3 fxG = fxToView * fxTri( uFxMap, vFxP * uFx.x, fxW, fxH );
  normal = normalize( normal - ( fxG - normal * dot( fxG, normal ) ) * uFx.y );
  roughnessFactor = clamp( roughnessFactor + ( fxH.x - 0.5 ) * 2.0 * uFx.z, 0.03, 1.0 );
  diffuseColor.rgb *= 1.0 + ( fxH.x - 0.5 ) * 2.0 * uFx.w;
  if ( uFxMacro.y > 0.0 ) {
    fxTri( uFxMap, vFxP * uFxMacro.x, fxW, fxH );
    diffuseColor.rgb *= 1.0 + ( fxH.y - 0.5 ) * 2.0 * uFxMacro.y;
    roughnessFactor = clamp( roughnessFactor + ( fxH.y - 0.5 ) * uFxMacro.y, 0.03, 1.0 );
  }
}`
// Metallic basecoat under lacquer. Flakes lie nearly flat, so the coat is lighter face-on and darker at
// the edges; each flake also tilts the basecoat normal a little. The lacquer gets a faint orange peel of its own.
const PAINT = /* glsl */`
{
  float fxV = saturate( dot( normal, normalize( vViewPosition ) ) );
  // the dark studio lights the sides less than the working light does, so the coat is lifted there to look the same blue in both
  vec3 fxRim = mix( vec3( 0.55, 0.66, 0.76 ), vec3( 0.46, 0.56, 0.67 ), uFxCalm ), fxFace = mix( vec3( 1.50, 1.48, 1.45 ), vec3( 0.97, 0.96, 0.94 ), uFxCalm );
  diffuseColor.rgb *= mix( mix( vec3( 0.60, 0.64, 0.68 ), fxRim, uFxCurve.w ), mix( vec3( 1.04, 1.04, 1.03 ), fxFace, uFxCurve.w ), smoothstep( 0.0, mix( 0.85, 0.9, uFxCurve.w ), fxV ) );
  if ( uFxOn > 0.5 ) {
    vec3 fxW = fxWeights(), fxP = vFxP * uFx.x; vec2 fxH;
    vec4 fxF = texture2D( uFxMap, fxP.zy ) * fxW.x + texture2D( uFxMap, fxP.xz + 0.37 ) * fxW.y + texture2D( uFxMap, fxP.xy + 0.71 ) * fxW.z;
    normal = normalize( normal + fxToView * ( fxF.xyz * 2.0 - 1.0 ) * uFx.y );
    diffuseColor.rgb *= 1.0 + ( fxF.a - 0.5 ) * uFx.w;
    #ifdef USE_CLEARCOAT
      vec3 fxG = fxToView * fxTri( uFxPeel, vFxP * 2.6, fxW, fxH );
      clearcoatNormal = normalize( clearcoatNormal - ( fxG - clearcoatNormal * dot( fxG, clearcoatNormal ) ) * 0.0025 );
    #endif
  }
}`
// Reflections on glass keep full strength however clear the pane is: alpha rises where the surface reflects.
const GLASS = /* glsl */`
{
  vec3 fxR = min( totalSpecular, vec3( 1.4 ) ); float fxA = diffuseColor.a;
  // window panes, not lamp covers: a studio light mirrored whole would lie on them as a hard white patch
  float fxP = max( fxR.r, max( fxR.g, fxR.b ) ); if ( uFxCurve.w > 0.5 && fxP > 0.16 && max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) < 0.05 ) fxR *= ( 0.16 + 0.26 * ( 1.0 - exp( ( 0.16 - fxP ) / 0.45 ) ) ) / fxP;
  // a cabin is dark seen from outside, but the same pane is clear to somebody sitting in it
  fxA *= 1.0 - 0.78 * uFxCabin;
  float fxT = fxA; fxA += ( 1.0 - fxA ) * min( 1.0, max( fxR.r, max( fxR.g, fxR.b ) ) );
  outgoingLight = ( totalDiffuse * fxT + totalEmissiveRadiance + fxR ) / max( fxA, 1e-3 );
  diffuseColor.a = fxA;
}
#include <opaque_fragment>`
// Turned parts: brush marks run round the axis. For a part centred on its origin that is the cross product of the
// normal and the position, whichever way the axis points.
const TURNED = /* glsl */`#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
{
  vec3 fxT = cross( vFxN, vFxP );
  fxT = fxToView * fxT; fxT -= normal * dot( fxT, normal );
  float fxL = length( fxT );
  if ( fxL > 1e-9 ) { material.anisotropyT = fxT / fxL; material.anisotropyB = cross( normal, fxT / fxL ); }
  else { // no direction to brush in, as on a ball or an end face's centre: any will do, but none at all makes a light behind the surface 0 times infinity
    material.anisotropy = 0.0; material.alphaT = pow2( material.roughness );
    material.anisotropyT = normalize( cross( normal, abs( normal.y ) < 0.9 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 ) ) ); material.anisotropyB = cross( normal, material.anisotropyT );
  }
}
#endif`

// Lacquer reflects more than its textbook 4 percent here, making up for a studio sky far dimmer than a real one.
const LACQUER = '\n#ifdef USE_CLEARCOAT\nmaterial.clearcoatF0 = vec3( 0.10 );\n#endif'

/** In the working light the paint round the engine bay would mirror the big lamp overhead as pale sheets. There its reflections are drawn
    three quarters of the way to one even tone; glass, metal and black parts keep theirs. EST: strength fitted to pictures of the bay in the bright studio. */
const EVEN = /* glsl */`
float fxEven = 0.75 * uFxCalm * uFxCurve.w; radiance = mix( radiance, vec3( 0.4 ), fxEven );
#ifdef USE_CLEARCOAT
  clearcoatRadiance = mix( clearcoatRadiance, vec3( 0.4 ), fxEven );
#endif`
function patch(fx: Surface, shader: THREE.WebGLProgramParametersWithUniforms) {
  const { kind = 'grain', map = grainTex, tile = 0.1, bump = 0, rough = 0, tint = 0, macro = [1, 0], always } = fx
  Object.assign(shader.uniforms, {
    uFxMap: { value: map }, uFxPeel: { value: grainTex }, uFx: { value: new THREE.Vector4(1 / tile, bump, rough, tint) },
    uFxMacro: { value: new THREE.Vector2(1 / macro[0], macro[1]) }, uFxOn: always ? { value: 1 } : detail, uFxCabin: cabin, uFxCalm: calm, uFxSide: { value: fx.outside ? -1 : fx.inside ? 1 : 0 },
  })
  const batch = (shader as { batching?: boolean }).batching ? '#define FX_BATCH\n' : ''
  shader.vertexShader = batch + VERT + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFxP = position; vFxN = normal;\n#ifdef FX_BATCH\nvFxM = mat3( batchingMatrix );\n#endif')
  shader.fragmentShader = batch + (kind === 'paint' ? '#define FX_SKIN\n' : '') + PARS + (kind === 'paint' ? '\nuniform sampler2D uFxPeel;' : '\nuniform float uFxCabin;') + '\n' + shader.fragmentShader
    .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n' + (kind === 'paint' ? PAINT : GRAIN))
    .replace('#include <lights_physical_fragment>', TURNED + (kind === 'paint' ? LACQUER : ''))
  if (kind === 'paint') shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n' + EVEN)
  if (kind === 'glass') shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', GLASS)
}

export class SurfaceStandard extends THREE.MeshStandardMaterial {
  fx: Surface = {}
  constructor(p: THREE.MeshStandardMaterialParameters = {}, fx: Surface = {}) { super(p); this.fx = fx }
  override copy(m: this) { super.copy(m); this.fx = m.fx; return this }
  override onBeforeCompile(s: THREE.WebGLProgramParametersWithUniforms) { patch(this.fx, s) }
  override customProgramCacheKey() { return 'fx-' + (this.fx.kind ?? 'grain') }
}
export class SurfacePhysical extends THREE.MeshPhysicalMaterial {
  fx: Surface = {}
  constructor(p: THREE.MeshPhysicalMaterialParameters = {}, fx: Surface = {}) { super(p); this.fx = fx }
  override copy(m: this) { super.copy(m); this.fx = m.fx; return this }
  override onBeforeCompile(s: THREE.WebGLProgramParametersWithUniforms) { patch(this.fx, s) }
  override customProgramCacheKey() { return 'fx-' + (this.fx.kind ?? 'grain') }
}
export { flakeTex, grainTex, weaveTex }
