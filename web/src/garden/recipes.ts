import type { SaveState } from '../types';
import { playSfx } from '../core/audio';
import { hapticSuccess } from '../core/native';
import { logMilestone, recordTodayStat, saveState } from '../core/state';

export interface KitaRecipe {
  id: string;
  ico: string;
  name: string;
  desc: string;
  ingredients: Array<{ cropId: string; qty: number }>;
  rewardSun: number;
  rewardWater: number;
}

export const KITA_RECIPES: KitaRecipe[] = [
  {
    id: 'knusper_snack',
    ico: '🥕',
    name: 'Kita-Knusper-Snack',
    desc: 'Knackige Möhren-Sticks mit duftendem Kamillen-Dip für die Frühstückspause.',
    ingredients: [
      { cropId: 'carrot', qty: 1 },
      { cropId: 'daisy', qty: 1 }
    ],
    rewardSun: 26,
    rewardWater: 1
  },
  {
    id: 'sommer_tee',
    ico: '🍵',
    name: 'Kita-Sommertee',
    desc: 'Fruchtiger Erdbeer-Kamillentee, lauwarm serviert auf der Gartenbank.',
    ingredients: [
      { cropId: 'strawberry', qty: 1 },
      { cropId: 'daisy', qty: 1 }
    ],
    rewardSun: 30,
    rewardWater: 1
  },
  {
    id: 'bunter_teller',
    ico: '🥗',
    name: 'Bunter Obst-Gemüse-Teller',
    desc: 'Farbenfroher Nachmittagsteller für die Sonnen- und Wichtelgruppe.',
    ingredients: [
      { cropId: 'carrot', qty: 2 },
      { cropId: 'strawberry', qty: 1 }
    ],
    rewardSun: 42,
    rewardWater: 1
  },
  {
    id: 'duft_strauss',
    ico: '💐',
    name: 'Frühlings-Duftstrauß',
    desc: 'Frische Tulpen und beruhigender Lavendel für den Eingangsbereich.',
    ingredients: [
      { cropId: 'tulip', qty: 1 },
      { cropId: 'lavender', qty: 1 }
    ],
    rewardSun: 48,
    rewardWater: 1
  },
  {
    id: 'beeren_quark',
    ico: '🥣',
    name: 'Beeren-Quark-Schale',
    desc: 'Cremiger Naturquark mit frischen Erdbeeren und süßen Blaubeeren.',
    ingredients: [
      { cropId: 'strawberry', qty: 1 },
      { cropId: 'blueberry', qty: 1 }
    ],
    rewardSun: 54,
    rewardWater: 1
  },
  {
    id: 'sonnen_salat',
    ico: '🌻',
    name: 'Sonnenschein-Salat',
    desc: 'Möhren-Rohkost mit gerösteten Sonnenblumenkernen – voller Energie!',
    ingredients: [
      { cropId: 'sunflower', qty: 1 },
      { cropId: 'carrot', qty: 2 }
    ],
    rewardSun: 58,
    rewardWater: 1
  },
  {
    id: 'schlummer_tee',
    ico: '💜',
    name: 'Schlummer-Beeren-Tee',
    desc: 'Sanfter Lavendel-Blaubeer-Aufguss für gemütliche Vorleserunden.',
    ingredients: [
      { cropId: 'lavender', qty: 1 },
      { cropId: 'blueberry', qty: 1 }
    ],
    rewardSun: 60,
    rewardWater: 1
  },
  {
    id: 'herbst_suppe',
    ico: '🍲',
    name: 'Warme Kita-Herbstsuppe',
    desc: 'Samtige Kürbis-Karotten-Suppe für kalte Tage nach dem Draußenspielen.',
    ingredients: [
      { cropId: 'pumpkin', qty: 1 },
      { cropId: 'carrot', qty: 2 }
    ],
    rewardSun: 74,
    rewardWater: 2
  },
  {
    id: 'erntedank_kranz',
    ico: '🌾',
    name: 'Erntedank-Tischkranz',
    desc: 'Prächtiger Jahreszeitentisch mit Kürbis, Sonnenblume und Tulpe.',
    ingredients: [
      { cropId: 'pumpkin', qty: 1 },
      { cropId: 'sunflower', qty: 1 },
      { cropId: 'tulip', qty: 1 }
    ],
    rewardSun: 102,
    rewardWater: 2
  },
  {
    id: 'fest_buffet',
    ico: '🧺',
    name: 'Großes Kita-Festbuffet',
    desc: 'Das Meisterwerk der Kita-Küche: Beeren, Kürbis und Kräuter für alle Familien!',
    ingredients: [
      { cropId: 'strawberry', qty: 1 },
      { cropId: 'blueberry', qty: 1 },
      { cropId: 'pumpkin', qty: 1 },
      { cropId: 'daisy', qty: 1 }
    ],
    rewardSun: 130,
    rewardWater: 2
  }
];

import { effectivePortionMult, getKitaGroupScale, scaleRewardSun, scaleRewardWater } from './kitaKitchen';

export interface ScaledKitaRecipe extends KitaRecipe {
  effMult: number;
  kids: number;
}

export function getScaledRecipe(st: SaveState, recipe: KitaRecipe): ScaledKitaRecipe {
  const scale = getKitaGroupScale(st);
  const effMult = effectivePortionMult(scale.mult, recipe.ingredients.length);
  return {
    ...recipe,
    effMult,
    kids: scale.kids,
    ingredients: recipe.ingredients.map(ing => ({ cropId: ing.cropId, qty: ing.qty * effMult })),
    rewardSun: scaleRewardSun(recipe.rewardSun, effMult),
    rewardWater: scaleRewardWater(recipe.rewardWater, effMult)
  };
}

export function canCookRecipe(recipe: KitaRecipe, basket: Record<string, number>, st?: SaveState): boolean {
  const eff = st ? getScaledRecipe(st, recipe) : recipe;
  return eff.ingredients.every(ing => (basket[ing.cropId] || 0) >= ing.qty);
}

export function countCookableRecipes(basket: Record<string, number>, st?: SaveState): number {
  return KITA_RECIPES.filter(r => canCookRecipe(r, basket, st)).length;
}

export function cookKitaRecipe(
  st: SaveState,
  recipeId: string
): { recipe: ScaledKitaRecipe; firstDiscovery: boolean; totalSun: number; water: number } | null {
  const base = KITA_RECIPES.find(r => r.id === recipeId);
  if (!base) return null;
  const recipe = getScaledRecipe(st, base);
  if (!canCookRecipe(base, st.farm32.basket, st)) return null;

  for (const ing of recipe.ingredients) {
    st.farm32.basket[ing.cropId] = Math.max(0, (st.farm32.basket[ing.cropId] || 0) - ing.qty);
    if (st.farm32.basket[ing.cropId] === 0) delete st.farm32.basket[ing.cropId];
  }

  if (!Array.isArray(st.farm32.recipesCooked)) st.farm32.recipesCooked = [];
  const firstDiscovery = !st.farm32.recipesCooked.includes(recipe.id);
  if (firstDiscovery) st.farm32.recipesCooked.push(recipe.id);
  st.farm32.recipesCount = (st.farm32.recipesCount || 0) + 1;

  // Small first-discovery bonus (+10 sun)
  const totalSun = recipe.rewardSun + (firstDiscovery ? 10 : 0);
  st.sun += totalSun;
  st.water += recipe.rewardWater;
  recordTodayStat(st, { sunEarned: totalSun });
  logMilestone(
    st,
    recipe.ico,
    firstDiscovery
      ? `Neues Kita-Rezept entdeckt: „${recipe.name}“ (${recipe.kids} Kinder, +${totalSun} ✦)!`
      : `Kita-Rezept „${recipe.name}“ für ${recipe.kids} Kinder gekocht (+${totalSun} ✦).`
  );

  playSfx('win');
  hapticSuccess();
  saveState(st);
  return { recipe, firstDiscovery, totalSun, water: recipe.rewardWater };
}
