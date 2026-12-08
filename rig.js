import * as T from 'three';
import {isHammer} from './layers.js?v=066';
import {NURBSCurve} from 'three/addons/curves/NURBSCurve.js';
const palette={13:0xff0000,14:0x00ff00,17:0xffff00,29:0x6633a6,30:0xa63379,31:0xa6334c,22:0xa0a030};
export function curve(s){const pts=s.cvs.map(p=>new T.Vector4(p[0],p[1],p[2],p[3]??1));if(s.degree===1)return pts.map(p=>new T.Vector3(p.x,p.y,p.z));const k=[s.knots[0],...s.knots,s.knots.at(-1)];return new NURBSCurve(s.degree,k,pts).getPoints(Math.max(48,pts.length*8));}
export class Rig {
 constructor(data,layer,scene){this.nodes=new Map();this.controls=[];this.lines=[];this.root=new T.Group();scene.add(this.root);for(const t of data.transforms){const o=new T.Group();o.name=t.name;this.nodes.set(t.id,{o,t});}for(const {o,t} of this.nodes.values()){const p=this.nodes.get(t.parent);(p?.o||this.root).add(o);const m=new T.Matrix4().fromArray(t.worldMatrix);if(p)m.premultiply(new T.Matrix4().fromArray(p.t.worldMatrix).invert());m.decompose(o.position,o.quaternion,o.scale);o.userData.initial=m.clone();}for(const c of data.controllers){if(isHammer(c.node))continue;const n=this.nodes.get(c.node);if(!n)continue;const info=layer.controls.get(c.node);this.controls.push(n);for(const s of c.shapes){const si=info?.shapes.find(a=>a.node===s.name)||info||{};if(isHammer(s.name)||(si.effectiveLayers||[]).some(isHammer))continue;const color=Array.isArray(si.estimatedColor)?new T.Color(...si.estimatedColor.flat()):palette[si.estimatedColor]??0x79cfff;const line=new T.Line(new T.BufferGeometry().setFromPoints(curve(s)),new T.LineBasicMaterial({color,depthTest:false}));line.renderOrder=10;line.userData={n,si};n.o.add(line);this.lines.push(line);}}this.root.updateMatrixWorld(true);}
 refresh(layer){for(const l of this.lines)l.visible=layer.visible(l.userData.si)}
 reset(){for(const {o} of this.nodes.values())o.userData.initial.decompose(o.position,o.quaternion,o.scale);this.root.updateMatrixWorld(true)}
}
