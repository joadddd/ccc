export class AudioEngine {
 constructor(settings){this.settings={...settings};this.context=null;this.master=null;this.ready=false;this.tracks={menu:new Audio("./assets/meme.mp3"),play:new Audio("./assets/meme.mp3"),over:new Audio("./assets/meme.mp3")};for(const track of Object.values(this.tracks)){track.preload="none";track.loop=true;track.volume=this.settings.volume*0.2;}this.tracks.over.loop=false;this.active=null;}
 async unlock(){if(this.ready)return;try{const T=window.AudioContext||window.webkitAudioContext;if(T){this.context=new T();this.master=this.context.createGain();this.master.gain.value=this.settings.volume;this.master.connect(this.context.destination);this.ready=true;if(this.context.state==="suspended")await this.context.resume();}}catch{this.context=null;this.master=null;this.ready=false;}}
 async resume(){await this.unlock();if(this.context&&this.context.state!=="running")this.context.resume().catch(()=>{});if(this.active&&this.settings.bgm)this.active.play().catch(()=>{});}
 setSettings(settings){this.settings={...settings};if(this.master&&this.context)this.master.gain.setTargetAtTime(settings.volume,this.context.currentTime,.04);for(const track of Object.values(this.tracks))track.volume=settings.volume*.2;if(!settings.bgm)this.pauseMusic();else if(this.active&&this.ready)this.active.play().catch(()=>{});}
 async playTrack(name,loop=true){await this.unlock();if(this.context&&this.context.state!=="running")this.context.resume().catch(()=>{});this.stopMusic();const track=this.tracks[name];if(!track||!this.settings.bgm)return;track.loop=loop;track.currentTime=0;this.active=track;track.play().catch(()=>{});}
 playMenu(){return this.playTrack("menu",true);}
 playGame(){return this.playTrack("play",true);}
 playGameOver(){return this.playTrack("over",false);}
 pauseMusic(){if(this.active)this.active.pause();}
 stopMusic(){for(const track of Object.values(this.tracks)){track.pause();track.currentTime=0;}this.active=null;}
 suspend(){this.pauseMusic();if(this.context&&this.context.state==="running")this.context.suspend().catch(()=>{});}
 tone(frequency,duration,shape="sine",volume=.08,bend=0){if(!this.context||!this.master||this.context.state!=="running")return;try{const now=this.context.currentTime,o=this.context.createOscillator(),g=this.context.createGain();o.type=shape;o.frequency.setValueAtTime(Math.max(35,frequency),now);if(bend)o.frequency.exponentialRampToValueAtTime(Math.max(35,frequency+bend),now+duration);g.gain.setValueAtTime(Math.max(.0001,volume),now);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(this.master);o.start(now);o.stop(now+duration+.015);o.onended=()=>{o.disconnect();g.disconnect();};}catch{}}
 playFlap(){if(this.settings.sfx)this.tone(460,.12,"triangle",.12,-180);}
 playScore(){if(!this.settings.sfx)return;this.tone(680,.11,"sine",.12,100);window.setTimeout(()=>this.tone(910,.15,"sine",.1,70),70);}
 playCrash(){if(this.settings.sfx){this.tone(190,.22,"triangle",.16,-100);this.tone(92,.3,"sine",.12,-35);}}
}