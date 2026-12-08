export const isHammer = name => /hammer/i.test(name || "");
export const isPanelLayer = name => !isHammer(name) && !["hand_p_point","ground","skin_jnt","sys_jnt"].includes(String(name).toLowerCase());
export class LayerManager {
 constructor(data){this.layers=data.layers.filter(l=>!isHammer(l.name));this.panelLayers=this.layers.filter(l=>isPanelLayer(l.name));this.original=new Map(this.layers.map(l=>[l.name,l.attributes.visibility!==false]));this.state=new Map(this.original);this.controls=new Map(data.controllers.filter(c=>!isHammer(c.node)).map(c=>[c.node,c]));this.types=new Map(this.layers.map(l=>[l.name,l.attributes.displayType]));}
 visible(s){
  if(isHammer(s.node)||(s.effectiveLayers||[]).some(isHammer))return false;
  if(!this.force && !(this.dg ? this.dg.visibility(s) : !s.hiddenNodes?.length))return false;
  if((s.effectiveLayers||[]).some(n=>this.state.get(n)===false))return false;
  // A layer-driven override is a snapshot, not an independent visibility lock.
  return this.force || !(s.hiddenOverrides||[]).some(node=>!(s.assignments||[]).some(a=>a.node===node&&a.layer!=='defaultLayer'));
 }
 selectable(s){return this.visible(s)&&(s.effectiveLayers||[]).every(n=>!this.types.get(n))}
 reset(){this.state=new Map(this.original)}
}
