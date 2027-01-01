import { expect, test } from 'vitest'
import { ShaderChunk } from 'three'
import './normals'

test('no shader divides by the length of a normal that may be nought', () => {
  expect(ShaderChunk.normal_vertex).toContain('inversesqrt( max( dot( transformedNormal')
  expect(ShaderChunk.normal_vertex).not.toContain('normalize( transformedNormal )')
  expect(ShaderChunk.normal_fragment_begin).toContain('dot( vNormal, vNormal ) > 1e-6 ?')
  expect(ShaderChunk.normal_fragment_begin.split('dot( vNormal, vNormal ) > 1e-6 ?')[1].split(';')[0]).not.toContain('dFd') // undefined inside a condition
  expect(ShaderChunk.normal_fragment_begin).not.toContain('vec3 normal = normalize( vNormal );')
})
