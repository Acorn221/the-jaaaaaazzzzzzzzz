import { ShaderChunk } from 'three'

/* Where the normals of a face's corners cancel out, or a corner has none, three divides by zero: such a pixel is not a number, or
   thousands of times too bright, for a single picture while the view turns, and the glow spreads it. The pixel then takes the
   direction of the face itself. Patched in the pieces all of three's materials share, so it must be loaded before the first shader is built.
   MeshNormalMaterial, unused here, would not compile with it unless it has a normal map or is flat-shaded: it lacks vViewPosition otherwise. */
const swap = (k: 'normal_vertex' | 'normal_fragment_begin', from: string, to: string) => {
  if (!ShaderChunk[k].includes(from)) { if (!ShaderChunk[k].includes(to)) console.warn(`${k}: patch did not apply`); return }
  ShaderChunk[k] = ShaderChunk[k].replace(from, to)
}
swap('normal_vertex', 'vNormal = normalize( transformedNormal );', 'vNormal = transformedNormal * inversesqrt( max( dot( transformedNormal, transformedNormal ), 1e-24 ) );')
swap('normal_fragment_begin', 'vec3 normal = normalize( vNormal );',
  // the derivatives stay outside the condition: inside it they are undefined where the neighbouring pixel takes the other way
  `vec3 faceN = cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ); float faceL = dot( faceN, faceN );
	vec3 normal = dot( vNormal, vNormal ) > 1e-6 ? normalize( vNormal ) : ( faceL > 1e-30 ? faceN * inversesqrt( faceL ) : vec3( 0.0, 0.0, 1.0 ) ) * faceDirection;`)
