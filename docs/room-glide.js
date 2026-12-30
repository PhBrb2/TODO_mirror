// The view follows the finger directly and glides on for a moment once it is let go.
// The smoothing of the camera controls is not used for this: it takes a number of
// frames, so the view would trail behind the finger, the more the slower the room is.
import * as THREE from "three";

const GLIDE_SECONDS = 0.1; // the view travels this much longer at the speed it had
const MEMORY_SECONDS = 0.04; // a finger that rests before it lets go stops the view
const SLOWEST = 0.02;

export function createGlide(camera, controls) {
  const speed = new THREE.Vector3();
  const before = new THREE.Vector3();
  const step = new THREE.Vector3();
  let held = false;
  let gliding = false;
  let last = 0;

  function stop() {
    gliding = false;
    speed.set(0, 0, 0);
  }

  controls.addEventListener("start", () => {
    stop();
    held = true;
    before.copy(controls.target);
  });
  controls.addEventListener("end", () => {
    held = false;
    gliding = speed.length() > SLOWEST;
  });

  return {
    stop,
    // Before a frame is drawn, time in seconds. True while the view moves by itself.
    update(time) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      if (dt === 0) return gliding;
      if (held) {
        step.subVectors(controls.target, before).divideScalar(dt);
        before.copy(controls.target);
        speed.lerp(step, 1 - Math.exp(-dt / MEMORY_SECONDS));
      } else if (gliding) {
        const slower = Math.exp(-dt / GLIDE_SECONDS);
        step.copy(speed).multiplyScalar(GLIDE_SECONDS * (1 - slower));
        controls.target.add(step);
        camera.position.add(step);
        speed.multiplyScalar(slower);
        if (speed.length() < SLOWEST) stop();
      }
      return gliding;
    },
  };
}
