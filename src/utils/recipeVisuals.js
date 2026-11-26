const UNSPLASH = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`

const DISH_PHOTOS = {
  oatmeal: UNSPLASH('1517673132405-a56a62b18caf'),
  friedEggs: UNSPLASH('1525351484163-7529414344d8'),
  tvorog: UNSPLASH('1488477181946-6428a0291777'),
  lavashWrap: UNSPLASH('1626700051175-6818013e1d4f'),
  boiledEggs: UNSPLASH('1482049016688-2d3e1b311543'),
  dumplings: UNSPLASH('1534422298391-e4f8c172dddb'),
  chickenRice: UNSPLASH('1512058564366-18510be2db19'),
  friedRice: UNSPLASH('1603133872878-684f208fb84b'),
  buckwheat: UNSPLASH('1546069901-ba9599a7e63c'),
  pasta: UNSPLASH('1621996346565-e3dbc646d9a9'),
  potatoHash: UNSPLASH('1518977676601-b53f82aba655'),
  rostiPatties: UNSPLASH('1541592106381-b31e9677c0e5'),
  samsaPockets: UNSPLASH('1601050690597-df0568f70950'),
  sandwich: UNSPLASH('1528735602780-2552fd46c7af'),
  chickenSoup: UNSPLASH('1547592166-23ac45744acd'),
  lentilSoup: UNSPLASH('1547592180-85f173990554'),
}

const STEP_ACTION_PHOTOS = {
  chopping: UNSPLASH('1466637574441-749b8f19452f'),
  whisking: UNSPLASH('1556910103-1c02745aae4d'),
  'frying-pan': UNSPLASH('1556909114-f6e7ad7d3136'),
  'kazan-boil': UNSPLASH('1547592166-23ac45744acd'),
  'folding-wrap': UNSPLASH('1626700051175-6818013e1d4f'),
  simmering: UNSPLASH('1547592180-85f173990554'),
  'packing-bento': UNSPLASH('1546069901-ba9599a7e63c'),
  serving: UNSPLASH('1504674900247-0877df9cc836'),
}

export function getDishVisual(recipe) {
  if (!recipe) return { imageUrl: DISH_PHOTOS.chickenRice, actionType: 'serving', label: 'Dorm Dish' }
  const text = `${recipe.id || ''} ${recipe.name || ''} ${recipe.mainCarb || ''}`.toLowerCase()
  if (text.includes('oat')) return { imageUrl: DISH_PHOTOS.oatmeal, actionType: 'kazan-boil', label: 'Warm Oatmeal' }
  if (text.includes('chuchvara') || text.includes('barak') || text.includes('pelmeni')) return { imageUrl: DISH_PHOTOS.dumplings, actionType: 'kazan-boil', label: 'Boiled Dumplings' }
  if (text.includes('samsa') || text.includes('pirozhki')) return { imageUrl: DISH_PHOTOS.samsaPockets, actionType: 'folding-wrap', label: 'Golden Savory Pockets' }
  if (text.includes('lavash') || text.includes('wrap') || text.includes('roll')) return { imageUrl: DISH_PHOTOS.lavashWrap, actionType: 'folding-wrap', label: 'Toasted Lavash Wrap' }
  if (text.includes('tvorog')) return { imageUrl: DISH_PHOTOS.tvorog, actionType: 'serving', label: 'Fresh Tvorog Bowl' }
  if (text.includes('soup') || text.includes('mastava') || text.includes('sho‘rva') || text.includes('broth')) return { imageUrl: DISH_PHOTOS.chickenSoup, actionType: 'simmering', label: 'Hot Dorm Soup' }
  if (text.includes('lentil') || text.includes('loviya') || text.includes('stew') || text.includes('dimlama')) return { imageUrl: DISH_PHOTOS.lentilSoup, actionType: 'simmering', label: 'Kazan Stew' }
  if (text.includes('pasta') || text.includes('noodle') || text.includes('vermicelli')) return { imageUrl: DISH_PHOTOS.pasta, actionType: 'frying-pan', label: 'Pan-Tossed Pasta' }
  if (text.includes('fried rice')) return { imageUrl: DISH_PHOTOS.friedRice, actionType: 'frying-pan', label: 'Golden Fried Rice' }
  if (text.includes('plov') || text.includes('rice')) return { imageUrl: DISH_PHOTOS.chickenRice, actionType: 'kazan-boil', label: 'Savory Rice Bowl' }
  if (text.includes('buckwheat') || text.includes('grechka')) return { imageUrl: DISH_PHOTOS.buckwheat, actionType: 'kazan-boil', label: 'Hearty Grechka Bowl' }
  if (text.includes('draniki') || text.includes('patties')) return { imageUrl: DISH_PHOTOS.rostiPatties, actionType: 'frying-pan', label: 'Crispy Potato Patties' }
  if (text.includes('potato')) return { imageUrl: DISH_PHOTOS.potatoHash, actionType: 'frying-pan', label: 'Golden Skillet Potatoes' }
  if (text.includes('sandwich') || text.includes('pocket')) return { imageUrl: DISH_PHOTOS.sandwich, actionType: 'packing-bento', label: 'Toasted Sandwich' }
  if (text.includes('boiled egg')) return { imageUrl: DISH_PHOTOS.boiledEggs, actionType: 'kazan-boil', label: 'Boiled Egg Plate' }
  if (text.includes('egg') || text.includes('omelette')) return { imageUrl: DISH_PHOTOS.friedEggs, actionType: 'frying-pan', label: 'Skillet Eggs' }
  return { imageUrl: DISH_PHOTOS.chickenRice, actionType: 'frying-pan', label: 'Freshly Cooked Meal' }
}

export function getStepVisual(stepText = '', recipe = null) {
  const s = stepText.toLowerCase()
  if (/(pack|cool|seal|foil|zip|bento|lunchbox|container|vent steam|steam escape)/.test(s)) return { actionType: 'packing-bento', actionLabel: 'Cool & Pack Safe', imageUrl: STEP_ACTION_PHOTOS['packing-bento'] }
  if (/(lavash|fold|roll|triangle|pocket|envelope|wrap|stuff|layer onto)/.test(s)) return { actionType: 'folding-wrap', actionLabel: 'Fill, Fold & Seal', imageUrl: STEP_ACTION_PHOTOS['folding-wrap'] }
  if (/(whisk|beat|crack|scramble|mash|mix with|spoon filling)/.test(s)) return { actionType: 'whisking', actionLabel: 'Mix & Prep Eggs', imageUrl: STEP_ACTION_PHOTOS.whisking }
  if (/(boil|kazan|rinse rice|drop in|hard-boil|cook pasta|al dente|drain)/.test(s)) return { actionType: 'kazan-boil', actionLabel: 'Boil in Kazan', imageUrl: STEP_ACTION_PHOTOS['kazan-boil'] }
  if (/(simmer|slow|lowest flame|lowest gas|braise|soak|skim foam|hours?)/.test(s)) return { actionType: 'simmering', actionLabel: 'Gentle Simmer', imageUrl: STEP_ACTION_PHOTOS.simmering }
  if (/(slice|dice|chop|grate|shred|mince|peel|squeeze)/.test(s)) return { actionType: 'chopping', actionLabel: 'Prep & Chop', imageUrl: STEP_ACTION_PHOTOS.chopping }
  if (/(pan|sear|fry|skillet|skovorodka|sauté|toast|brown|stir-fry|bake|oven|duxovka|glaze)/.test(s)) return { actionType: 'frying-pan', actionLabel: 'Pan-Sear & Toast', imageUrl: STEP_ACTION_PHOTOS['frying-pan'] }
  const dish = getDishVisual(recipe)
  return { actionType: 'serving', actionLabel: 'Finish & Serve', imageUrl: dish.imageUrl || STEP_ACTION_PHOTOS.serving }
}
