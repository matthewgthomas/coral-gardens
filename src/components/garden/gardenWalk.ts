import * as THREE from 'three';
import type { GardenZone } from '../../types/atlas';
import { canWalkAt, walkSurfaceHeight } from './gardenModel';

export type WalkPerspective = 'villager' | 'towosi';
export type WalkAction = 'forward' | 'back' | 'turnLeft' | 'turnRight' | 'stepLeft' | 'stepRight' | 'lookUp' | 'lookDown';
type Viewpoint = [x: number, z: number, facingX: number, facingZ: number];

const startingPoints: Record<WalkPerspective, Viewpoint> = {
  villager: [36.2, 5.1, 35.5, -1.3],
  towosi: [0, 3, 12, 3],
};
const destinations: Record<GardenZone, Viewpoint> = {
  reef_coast: [-31.6, 9.4, -42, 10.7],
  rayboag_odila: [-25, 8, -33, 9],
  buyagu_garden: startingPoints.towosi,
  village_baku: startingPoints.villager,
};
const eyeHeight = 1.64;
const pace = 4.6;
const turnSpeed = 1.65;

export function createGardenWalk() {
  const camera = new THREE.PerspectiveCamera(61, 1, 0.09, 155);
  camera.rotation.order = 'YXZ';
  const eye = camera.position;

  function place([x, z, facingX, facingZ]: Viewpoint) {
    eye.set(x, walkSurfaceHeight(x, z) + eyeHeight, z);
    camera.rotation.set(-0.07, Math.atan2(x - facingX, z - facingZ), 0);
  }

  function look(yaw: number, pitch: number) {
    camera.rotation.y = THREE.MathUtils.euclideanModulo(camera.rotation.y + yaw + Math.PI, 2 * Math.PI) - Math.PI;
    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + pitch, -1.17, 1.17);
  }

  function move(forward: number, sideways: number) {
    const angle = camera.rotation.y;
    const dx = -Math.sin(angle) * forward + Math.cos(angle) * sideways;
    const dz = -Math.cos(angle) * forward - Math.sin(angle) * sideways;
    // Small steps prevent crossing a fence or wall on a slow frame.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18));
    for (let i = 0; i < steps; i++) {
      if (canWalkAt(eye.x + dx / steps, eye.z)) eye.x += dx / steps;
      if (canWalkAt(eye.x, eye.z + dz / steps)) eye.z += dz / steps;
    }
    eye.y = walkSurfaceHeight(eye.x, eye.z) + eyeHeight;
  }

  function advance(actions: ReadonlySet<WalkAction>, seconds: number) {
    const direction = (positive: WalkAction, negative: WalkAction) =>
      Number(actions.has(positive)) - Number(actions.has(negative));
    const yaw = direction('turnLeft', 'turnRight');
    const pitch = direction('lookUp', 'lookDown');
    if (yaw || pitch) look(yaw * seconds * turnSpeed, pitch * seconds * turnSpeed);
    const forward = direction('forward', 'back');
    const sideways = direction('stepRight', 'stepLeft');
    if (forward || sideways) {
      const distance = seconds * pace / Math.hypot(forward, sideways);
      move(forward * distance, sideways * distance);
    }
  }

  return {
    camera,
    look,
    advance,
    goTo(perspective: WalkPerspective, zone: GardenZone | 'all') {
      place(zone === 'all' ? startingPoints[perspective] : destinations[zone]);
    },
  };
}
