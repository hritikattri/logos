from pathlib import Path
p=Path('web/src/components/learning/Spatial.tsx');s=p.read_text()
s=s.replace('function Floor({ dark }: { dark: boolean })', 'function Floor({ dark,axes=true }: { dark: boolean;axes?:boolean })')
s=s.replace('<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, level, 0]} receiveShadow>', '{!dark&&<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, level, 0]} receiveShadow>')
s=s.replace('      </mesh>\n      <gridHelper','      </mesh>}\n      <gridHelper',1)
a=s.index('      <SolidArrow end={[3.1');b=s.index('      <mesh>',a);s=s[:a]+'      {axes&&<>\n'+s[a:b]+'      </>}\n'+s[b:]
# Extend the shared spatial renderer without replacing any persisted camera or vector inputs.
s=s.replace('  onSelect,\n}: {\n  tilt: number;', '  onSelect,\n  reveal=3,reverse=false,\n}: {\n  reveal?:number;reverse?:boolean;\n  tilt: number;',1)
a=s.index('function VectorScene(');b=s.index('function SurfaceScene(',a);v=s[a:b]
v=v.replace('    n = cross(u, v),','    n = cross(u, v).map(x=>reverse?-x:x) as V3,')
v=v.replace('<Floor dark />','<Floor dark axes={reveal>=3}/>')
v=v.replace('      <Quad points=', '      {reveal>=2&&<> <Quad points=',1)
v=v.replace('      {[v, n].map((p, i) => (','      </>}\n      {(reveal>=3?[v,n]:reveal>=1?[v]:[]).map((p, i) => (')
v=v.replace('      <SolidArrow\n        end={v}', '      {reveal>=1&&<SolidArrow\n        end={v}')
v=v.replace("onSelect={() => onSelect('v')}\n      />", "onSelect={() => onSelect('v')}\n      />}")
v=v.replace('      <SolidArrow\n        end={n}', '      {reveal>=3&&<SolidArrow\n        end={n}')
v=v.replace("onSelect={() => onSelect('normal')}\n      />", "onSelect={() => onSelect('normal')}\n      />}")
s=s[:a]+v+s[b:]
a=s.index('export default function Spatial(');tail=s[a:]
tail=tail.replace("  kind,\n", "  kind,\n  reveal=3,reverse=false,\n",1).replace("  kind: 'vectors' | 'surface';", "  kind: 'vectors' | 'surface';\n  reveal?:number;reverse?:boolean;",1)
tail=tail.replace("text: 'u × v',", "text:reverse?'v × u':'u × v',").replace('point: cross([2, 0, 0], second ?? [0.6, 1.6, tilt]),','point: cross([2, 0, 0], second ?? [0.6, 1.6, tilt]).map(x=>reverse?-x:x) as V3,')
tail=tail.replace("          ]\n        :", "          ].filter(label=>label.id==='u'||(label.id==='v'?reveal>=1:reveal>=3))\n        :",1)
# Filtering widens tuple inference; assert the documented coordinates at definition sites.
tail=tail.replace("point: [2, 0, 0],", "point: [2, 0, 0] as V3,")
tail=tail.replace("point: second ?? [0.6, 1.6, tilt],", "point: second ?? [0.6, 1.6, tilt] as V3,")
tail=tail.replace('[kind, tilt, x, y, second]', '[kind, tilt, x, y, second,reveal,reverse]')
tail=tail.replace('                  tilt={tilt}', '                  tilt={tilt}\n                  reveal={reveal} reverse={reverse}')
s=s[:a]+tail;p.write_text(s)
