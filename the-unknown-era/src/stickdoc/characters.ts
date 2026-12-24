/**
 * Cast. Every character shares the same skeleton and line weights (rig.ts / Stickman.tsx);
 * identity comes from outfit colour, silhouette accessories (cap, scarf, headset, glasses)
 * and a fixed palette per character, so they stay recognisable from any shot size.
 */
import type {Outfit} from './Stickman';

/** The Unknown Era host: navy jacket, mustard scarf, round glasses, dark tuft */
export const HOST: Outfit = {
  body: '#2f4fa3',
  bodyShade: '#223a7c',
  sleeve: true,
  lapels: '#26418a',
  shirt: '#f2ecdf',
  scarf: '#f2b22e',
  shoes: '#3a2a26',
  hair: '#2b2230',
  glasses: true,
  pockets: false,
};

/** Lt. Col. Stanislav Petrov, duty officer (stylised Soviet officer's uniform) */
export const PETROV: Outfit = {
  body: '#6f8f45',
  bodyShade: '#54703a',
  sleeve: true,
  shirt: '#e9e3cf',
  tie: '#3d4a2a',
  belt: '#6b3f22',
  buckle: '#e0b84f',
  boards: '#e0b84f',
  boardStar: '#f5e6a8',
  buttons: '#e8c25a',
  pockets: true,
  badge: '#c8423b',
  shoes: '#241d1d',
  hat: {kind: 'officer', crown: '#6f8f45', band: '#2f5fae', visor: '#1f1b20', badge: '#d8332c'},
};

/** Duty operator: lighter shirt, headset — reads instantly as "the one at the console" */
export const OPERATOR: Outfit = {
  body: '#d79a3e',
  bodyShade: '#b97c2c',
  sleeve: true,
  shirt: '#f3ead6',
  boards: '#e0b84f',
  pockets: true,
  buttons: '#f0d68a',
  shoes: '#2b2222',
  headset: '#3d4350',
  hair: '#6b3a22',
};

/** background operators (crowd) — same rig, simpler outfits */
export const CREW: Outfit[] = [
  {body: '#4aa3a0', bodyShade: '#35807e', sleeve: true, shirt: '#f3ead6', shoes: '#2b2222', headset: '#3d4350', hair: '#3a2a22'},
  {body: '#c75b4a', bodyShade: '#a24536', sleeve: true, shirt: '#f3ead6', shoes: '#2b2222', headset: '#3d4350', hair: '#2b2230'},
  {body: '#8a6bc2', bodyShade: '#6c52a0', sleeve: true, shirt: '#f3ead6', shoes: '#2b2222', headset: '#3d4350', hair: '#5a3a24'},
];
