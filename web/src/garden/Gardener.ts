import type {AvatarConfig} from '../types'
import {SKIN_TONES,HAIR_COLORS,OUTFIT_COLORS} from './avatarCustomizer'

type Facing='left'|'right'|'up'|'down'
const defaultLook:AvatarConfig={skin:'light',hair:'chestnut',outfit:'sage',hat:'straw'}
import {drawPerson} from './People.ts'
export function drawGardener(c:CanvasRenderingContext2D,look:AvatarConfig=defaultLook,x:number,y:number,dir:Facing,walk:number,tick:number,watering=0,bend=0){
 const hair=HAIR_COLORS.find(v=>v.id===look.hair)?.hex||'#7c4e2e'
 const skin=SKIN_TONES.find(v=>v.id===look.skin)?.hex||'#f5cfa9'
 const cloth=OUTFIT_COLORS.find(v=>v.id===look.outfit)?.hex||'#5d8b6f'
 drawPerson(c,'player',x,y,dir,walk,tick,{hair,skin,cloth,hat:look.hat},watering,bend)
}
