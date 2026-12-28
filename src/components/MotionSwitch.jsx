import { calm, setCalm } from '../hooks.js';

/** Turns every effect on the page off or on. The choice is remembered on this device. */
export default function MotionSwitch() {
  return <button type="button" className="motion" onClick={() => setCalm(!calm)}>{calm ? 'Turn motion on' : 'Reduce motion'}</button>;
}
