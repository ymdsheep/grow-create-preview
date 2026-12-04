export const DURATION=15000;
export const TOWN=Object.freeze({start:11000,end:15000});
export const TREE_GROWTH=Object.freeze({start:1500,end:10200});
export const TREE_HEIGHTS=Object.freeze([216,552,813,1126]);
const clamp=value=>Math.max(0,Math.min(1,value));
export const smooth=value=>{const p=clamp(value);return p*p*(3-2*p);};
const SPROUT_START_SCALE = .52;
const SPROUT_GROWTH_SHARE = .34;

export function treeHeight(time) {
 const progress = (time - TREE_GROWTH.start) / (TREE_GROWTH.end - TREE_GROWTH.start);
 const sproutScale = SPROUT_START_SCALE + (1 - SPROUT_START_SCALE) * smooth(progress / SPROUT_GROWTH_SHARE);
 return TREE_HEIGHTS[3] * smooth(progress) * sproutScale;
}
export function treeWeights(time){const h=treeHeight(time),a=smooth((h-175)/110),b=smooth((h-470)/170),c=smooth((h-760)/170);return[1-a,a-b,b-c,c];}
export function seedOpacity(time){return smooth((time-500)/300)*(1-smooth((time-1500)/500));}
export function townProgress(time){return smooth((time-TOWN.start)/(TOWN.end-TOWN.start));}
const POSE_WINDOWS={planting:[0,0,1500,1800],watering:[1500,1800,5100,5400],watching:[5100,5400,8200,8500],resting:[8200,8500,DURATION,DURATION]};
export function poseOpacity(name,time){const[start,full,fade,end]=POSE_WINDOWS[name],incoming=full===start?1:smooth((time-start)/(full-start)),outgoing=end===fade?0:smooth((time-fade)/(end-fade));return incoming*(1-outgoing);}
export function sampleTimes(){const values=new Set([0,DURATION,500,800,1500,1800,2000,5100,5400,8200,8500,10200,TOWN.start]);for(let t=0;t<DURATION;t+=80)values.add(t);return[...values].sort((a,b)=>a-b);}

export function treeScale(index,time){return Math.max(.00001,Math.min(treeHeight(time),[285,640,930,1126][index])/TREE_HEIGHTS[index]);}

// Keep the approved scene timing together; the shared browser clock plays it at 2x.
export const PLAYBACK_RATE=2;
export const PLAYBACK_DURATION=DURATION/PLAYBACK_RATE;

// Give the closing lead time to appear before the particle, verb and panorama begin.
const CLOSING_LEAD_MS=1310;
const closingLeadStart=TOWN.start-CLOSING_LEAD_MS*PLAYBACK_RATE;
export const COPY_CHANGE=Object.freeze({start:closingLeadStart-320*PLAYBACK_RATE,end:closingLeadStart});
export const COPY_START=Object.freeze({
 intro:500,
 opening:1450*PLAYBACK_RATE,
 closingLead:closingLeadStart,
 particle:TOWN.start,
 verb:TOWN.start
});
const COPY_END=Object.freeze({
 closingLead:TOWN.start,
 verb:TOWN.end
});
export const COPY_FADE_MS=290;
const CLOSING_FADE_MS=650;

export function characterTimings(phase, delays) {
 if (!delays.length) return [];
 const origin = delays[0];
 const closing = phase === 'particle' || phase === 'verb';
 const fade = (closing ? CLOSING_FADE_MS : COPY_FADE_MS) * PLAYBACK_RATE;
 const span = delays.at(-1) - origin;
 const phaseStart = COPY_START[phase];
 const phaseEnd = COPY_END[phase];
 const staggerScale = phaseEnd !== undefined && span > 0
  ? (phaseEnd - phaseStart - fade) / span
  : PLAYBACK_RATE;
 return delays.map(delay => {
  const start = phaseStart + (delay - origin) * staggerScale;
  return { start, end: start + fade };
 });
}
