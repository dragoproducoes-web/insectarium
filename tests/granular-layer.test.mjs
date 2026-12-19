import test from 'node:test';
import assert from 'node:assert/strict';
import { ContinuousGranularLayer } from '../src/granular-layer.js';

class Param {
  constructor(value = 0) { this.value = value; this.events = []; }
  setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); }
  linearRampToValueAtTime(value, time) { this.value = value; this.events.push(['ramp', value, time]); }
  exponentialRampToValueAtTime(value, time) { this.value = value; this.events.push(['exp', value, time]); }
  setTargetAtTime(value, time, constant) { this.value = value; this.events.push(['target', value, time, constant]); }
  cancelScheduledValues(time) { this.events.push(['cancel', time]); }
}
class Node {
  constructor(kind) { this.kind=kind; this.connections=[]; this.gain=new Param(1); this.frequency=new Param(350); this.pan=new Param(0); this.playbackRate=new Param(1); this.started=[]; this.stopped=[]; this.disconnected=false; this.loop=false; }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected=true; this.connections=[]; }
  start(...args) { this.started.push(args); }
  stop(time) { this.stopped.push(time); }
}
class FakeContext {
  constructor() { this.currentTime=10; this.sampleRate=48000; this.nodes=[]; }
  make(kind) { const node=new Node(kind); this.nodes.push(node); return node; }
  createGain() { return this.make('gain'); }
  createBufferSource() { return this.make('buffer-source'); }
  createBiquadFilter() { return this.make('filter'); }
  createWaveShaper() { return this.make('waveshaper'); }
  createStereoPanner() { return this.make('stereo-panner'); }
}
class FakeTimer {
  setInterval(callback, ms) { this.callback=callback; this.interval=ms; this.active=true; return 1; }
  clearInterval() { this.active=false; }
  tick() { this.callback?.(); }
}
const buffer = { duration: 4, numberOfChannels: 2 };

test('continuous granular layer schedules overlapping randomized grains with a bounded look-ahead', () => {
  const context=new FakeContext(), destination=new Node('destination'), timer=new FakeTimer();
  const layer=new ContinuousGranularLayer();
  layer.start({ context, buffer, destination, settings:{ density:20, grainMs:120, pitchJitter:7, positionSpread:1, level:0.3 }, random:()=>0.75, timer });
  const grains=context.nodes.filter(node=>node.kind==='buffer-source');
  assert.ok(grains.length>=2 && grains.length<=5, '120 ms look-ahead at 20 grains/s schedules a small bounded window');
  assert.ok(grains.every(node=>node.buffer===buffer));
  assert.ok(grains.every(node=>node.started[0][0]>=context.currentTime && node.started[0][0]<=context.currentTime+0.12));
  assert.ok(grains.every(node=>node.started[0][1]>=0 && node.started[0][1]<=buffer.duration));
  assert.ok(grains.every(node=>node.playbackRate.value>0));
  assert.equal(layer.isRunning,true);
  assert.equal(timer.interval,25);
});

test('live granular updates reuse the scheduler and change density, level and harmonic coloration', () => {
  const context=new FakeContext(), timer=new FakeTimer(), destination=new Node('destination');
  const layer=new ContinuousGranularLayer();
  layer.start({ context, buffer, destination, settings:{ density:8, grainMs:80, level:0.2, harmonicDrive:0 }, timer, random:()=>0.5 });
  const nodeCount=context.nodes.length;
  layer.update({ density:40, level:0.7, harmonicDrive:0.8, pitchJitter:12 });
  assert.equal(context.nodes.length,nodeCount,'updating controls must not recreate the output graph');
  assert.equal(layer.settings.density,40);
  assert.equal(layer.settings.level,0.7);
  assert.equal(layer.outputGain.gain.value,0.7,'layer level updates the shared output fader immediately');
  assert.equal(layer.settings.harmonicDrive,0.8);
  timer.tick();
  assert.ok(context.nodes.length>=nodeCount);
});

test('STOP is idempotent, clears the timer and cleans all active grain nodes', () => {
  const context=new FakeContext(), timer=new FakeTimer(), layer=new ContinuousGranularLayer();
  layer.start({ context, buffer, destination:new Node('destination'), settings:{ density:10, grainMs:100 }, timer, random:()=>0.5 });
  const sources=context.nodes.filter(node=>node.kind==='buffer-source');
  assert.equal(layer.stop(0),true);
  assert.equal(layer.stop(0),false);
  assert.equal(timer.active,false);
  assert.equal(layer.isRunning,false);
  assert.ok(sources.every(node=>node.stopped.length===1));
  layer.destroy();
  assert.ok(context.nodes.every(node=>node.disconnected));
});


test('a delayed timer tick skips missed grain windows instead of creating a burst', () => {
  const context=new FakeContext(), timer=new FakeTimer(), layer=new ContinuousGranularLayer();
  layer.start({ context, buffer, destination:new Node('destination'), settings:{ density:18, grainMs:70, randomness:0, pitchJitter:18 }, timer, random:()=>0.99 });
  const before=context.nodes.filter(node=>node.kind==='buffer-source').length;
  context.currentTime += 10;
  timer.tick();
  const after=context.nodes.filter(node=>node.kind==='buffer-source');
  assert.ok(after.length-before<=4,'late scheduler recovery should only refill the look-ahead window');
  assert.ok(after.slice(before).every(node=>node.started[0][0]>=context.currentTime));
  assert.ok(after.every(node=>Math.abs(node.playbackRate.value-1)<1e-9),'zero randomness disables pitch randomization');
  layer.destroy();
});


test('randomness depth varies grain timing, duration, pitch and stereo position', () => {
  const context=new FakeContext(), timer=new FakeTimer(), layer=new ContinuousGranularLayer();
  const sequence=[0.1,0.8,0.3,0.9,0.2,0.7,0.05,0.95,0.4,0.6,0.15,0.85,0.25,0.75];
  let index=0;
  layer.start({ context, buffer, destination:new Node('destination'), settings:{ density:24, grainMs:140, randomness:1, pitchJitter:12 }, timer, random:()=>sequence[index++%sequence.length] });
  const grains=context.nodes.filter(node=>node.kind==='buffer-source');
  const durations=new Set(grains.map(node=>node.started[0][2].toFixed(4)));
  const pitches=new Set(grains.map(node=>node.playbackRate.value.toFixed(4)));
  const starts=grains.map(node=>node.started[0][0]);
  const intervals=new Set(starts.slice(1).map((time,i)=>(time-starts[i]).toFixed(4)));
  const grainPans=context.nodes.filter(node=>node.kind==='stereo-panner').slice(1).map(node=>node.pan.value);
  assert.ok(grains.length>=2);
  assert.ok(durations.size>1,'randomness changes individual grain duration');
  assert.ok(pitches.size>1,'randomness changes individual grain pitch');
  assert.ok(intervals.size>1,'randomness changes inter-grain timing');
  assert.ok(grainPans.some(value=>Math.abs(value)>0.05),'randomness spreads grains across stereo');
  layer.destroy();
});
