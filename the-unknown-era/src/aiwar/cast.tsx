/**
 * Cast for "America vs China". The same stylised leads as the previous film (recognisable by silhouette and
 * wardrobe only), plus China's leader in the same neutral style: dark suit, white shirt, plain tie, black hair.
 * Nobody speaks on screen and no words are put in anyone's mouth: the film is narrated.
 */
import {Outfit} from '../stickdoc/Stickman';

export * from '../aidoc/cast';

/** Xi Jinping: dark suit, white shirt, burgundy tie, black swept hair */
export const XI: Outfit = {body: '#23262e', bodyShade: '#16181e', sleeve: true, lapels: '#1c1f26', shirt: '#f4f2ec', tie: '#7a2030', shoes: '#141414', hair: '#16161a', hairStyle: 'swept'};
/** Chinese and American engineers and office workers (generic) */
export const CN_ENGINEER: Outfit[] = [
  {body: '#eef2f6', bodyShade: '#ccd4dc', sleeve: true, pockets: true, shoes: '#2b2222', hair: '#141416', glasses: true},
  {body: '#3a4a6a', bodyShade: '#2c3a54', sleeve: true, shoes: '#2b2222', hair: '#18181a'},
  {body: '#8a3a3a', bodyShade: '#6e2e2e', sleeve: true, shoes: '#2b2222', hair: '#1a1616'},
  {body: '#5a6a5a', bodyShade: '#465446', sleeve: true, shoes: '#2b2222', hair: '#121214', glasses: true},
];
export const WORKER: Outfit = {body: '#e88a2a', bodyShade: '#c06e1e', sleeve: true, shoes: '#3a2a1e', hat: {kind: 'helmet', color: '#ffd23a', strap: '#c8a020'}};
export const FAMILY: Outfit[] = [
  {body: '#5a8ac8', bodyShade: '#4670a6', sleeve: true, shoes: '#2b2222', hair: '#5a3a22'},
  {body: '#c85a6a', bodyShade: '#a64656', sleeve: true, shoes: '#2b2222', hair: '#2a1a14'},
  {body: '#6ab07a', bodyShade: '#54906a', sleeve: true, shoes: '#2b2222', hair: '#d8b060'},
];
