export async function startAmbience() {
  const context = new AudioContext();
  try {
    await context.resume();
  } catch (error) {
    await context.close();
    throw error;
  }

  const now = context.currentTime;
  const level = context.createGain();
  level.gain.setValueAtTime(0, now);
  level.gain.linearRampToValueAtTime(.17, now + .3);
  level.connect(context.destination);

  const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;

  const pour = context.createBufferSource();
  pour.buffer = buffer;
  pour.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1120;
  filter.Q.value = .7;
  const ripple = context.createOscillator();
  const depth = context.createGain();
  ripple.frequency.value = .72;
  depth.gain.value = 450;
  ripple.connect(depth).connect(filter.frequency);
  pour.connect(filter).connect(level);
  pour.start();
  ripple.start();

  const click = context.createBufferSource();
  click.buffer = buffer;
  const impact = context.createBiquadFilter();
  impact.type = "bandpass";
  impact.frequency.value = 2450;
  impact.Q.value = 2.2;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(.41, now);
  envelope.gain.exponentialRampToValueAtTime(.0001, now + .045);
  click.connect(impact).connect(envelope).connect(context.destination);
  click.start(now, .1, .06);

  return () => {
    if (context.state !== "closed") void context.close();
  };
}
