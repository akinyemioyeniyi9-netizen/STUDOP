// Optional, generated cue; no external audio asset, tracking or autoplay.
const RESUME_TIMEOUT_MS=1500;
async function resumeWithin(ctx){
 let timer;try{return await Promise.race([Promise.resolve(ctx.resume()).then(()=>true,()=>false),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),RESUME_TIMEOUT_MS);})]);}finally{clearTimeout(timer);}
}
export function createCue(){
 let context=null,active=null,epoch=0,played=0,last='idle';
 function stop(){epoch++;if(active){try{active.osc.stop();}catch{}active.osc.disconnect();active.gain.disconnect();active=null;}}
 async function play(mute){
  stop();if(mute){last='muted';return last;}
  const ticket=epoch,Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Audio){last='unsupported';return last;}
  try{
   context??=new Audio();const ctx=context;const resumed=ctx.state==='running'||await resumeWithin(ctx);if(ticket!==epoch)return 'cancelled';if(!resumed||ctx.state!=='running'){last='unavailable';return last;}
   const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime;
   osc.type='sine';osc.frequency.value=523.25;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+.16);osc.connect(gain);gain.connect(context.destination);active={osc,gain};osc.onended=()=>{osc.disconnect();gain.disconnect();if(active?.osc===osc)active=null;};osc.start(t);osc.stop(t+.18);played++;last='scheduled';return last;
  }catch{if(ticket!==epoch)return 'cancelled';last='unavailable';return last;}
 }
 async function dispose(){stop();const prior=context;context=null;try{await prior?.close();}catch{}}
 return {play,stop,dispose,evidence:()=>({played,last,contextState:context?.state??'not-created'})};
}
