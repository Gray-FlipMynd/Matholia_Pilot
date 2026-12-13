import {portrait} from './People.ts'
import type { NpcId } from '../types';

export interface NpcProfile {
  id: NpcId;
  name: string;
  role: string;
  likes: string;
  quotes: string[];
}

export const NPCS: Record<NpcId, NpcProfile> = {
  kaya: {
    id: 'kaya',
    name: 'Frau Kaya',
    role: 'Kita-Köchin',
    likes: 'Erdbeeren, Karotten & Kürbis',
    quotes: [
      '„Danke dir! Die Kinder riechen das frische Essen schon vom Flur aus!“',
      '„Aus dem eigenen Garten schmeckt es doppelt so gut – die Sonnengruppe jubelt!“',
      '„Du bist unsere verlässlichste Garten-Helferin – ein riesiges Dankeschön!“',
      '„Sogar die kleinen Gemüsemuffel haben heute Nachschlag geholt!“',
      '„Mit deinen Ernten fühlt sich unsere Kita-Küche wie ein kleines Schlaraffenland an!“'
    ]
  },
  lea: {
    id: 'lea',
    name: 'Erzieherin Lea',
    role: 'Gruppenleitung',
    likes: 'Lavendel, Kamille & Tulpen',
    quotes: [
      '„Wie liebevoll! Der ganze Gruppenraum duftet sofort so ruhig und freundlich.“',
      '„Perfekt für unseren Morgenkreis – die Kinder staunen über die schönen Farben!“',
      '„Du hast wirklich ein tolles Gespür dafür, was den Kindern gut tut!“',
      '„In der Mittagsruhe waren heute alle in fünf Minuten entspannt eingeschlafen.“',
      '„Zusammen machen wir die Kita zum schönsten Wohlfühlort überhaupt!“'
    ]
  },
  karl: {
    id: 'karl',
    name: 'Opa Karl',
    role: 'Kita-Hausmeister',
    likes: 'Sonnenblumen & gute Gartengeräte',
    quotes: [
      '„Donnerwetter, saubere Gartenarbeit! Da lacht das alte Hausmeister-Herz.“',
      '„Wenn du so weitermachst, strahlt unser ganzer Kita-Hof bis zur Straße!“',
      '„Ich habe schon neue Blumenkästen für das Kita-Haus zurechtgesägt!“',
      '„Guter Boden, ruhige Hand – beim Rechnen genauso wie im Garten.“',
      '„Unser Kita-Garten ist ein echtes Schmuckstück geworden. Chapeau!“'
    ]
  }
};

export function createNpcPortrait(id:NpcId,sizePx=42){
 const cv=portrait(id)
 cv.className='npc-portrait'
 cv.style.width=cv.style.height=sizePx+'px'
 cv.style.imageRendering='auto'
 return cv
}

export function renderHeartsText(count: number): string {
  const n = Math.max(0, Math.min(5, count));
  return '❤️'.repeat(n) + '🤍'.repeat(5 - n);
}
