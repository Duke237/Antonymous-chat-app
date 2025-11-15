const adjectives = ['Silent','Crimson','Bright','Midnight','Gentle','Swift','Dark','Sunny','Blue','Green','Red','Gold'];
const animals = ['Fox','Tiger','Owl','Whale','Falcon','Panther','Sparrow','Bear','Wolf','Rabbit','Eagle','Stork'];

function randomInt(max){ return Math.floor(Math.random()*max); }

function generateAlias() {
  const adj = adjectives[randomInt(adjectives.length)];
  const animal = animals[randomInt(animals.length)];
  const suffix = Math.floor(Math.random()*900 + 100);
  return `${adj}${animal}${suffix}`;
}

module.exports = { generateAlias };
