export const lgaSeo=function lgaSeo(lga, state) {
  const c = lga.postalCode;
  const townList = lga.towns.filter((t) => t.postalCode).map((t) => t.name).slice(0, 5);
  const townsPhrase = townList.length
    ? ` including ${townList.join(', ')}${lga.towns.length > 5 ? ' and more' : ''}.`
    : '.';
  return `${lga.name} is a local government area in ${state.name} State, ${state.region} Nigeria. ` +
    `The ${lga.name} postal code is ${c}${townsPhrase} Browse every town and postal code in ${lga.name} below.`;
}
export const townSeo=function townSeo(town, lga, state) {
  return `${town.name}, ${lga.name} (${state.name} State) uses the postal code ${town.postalCode}. ` +
    `See the full address context, map location, and nearby postal codes for ${town.name}.`;
}
export const codeSeo=function codeSeo(code) {
  const s = new Set(code.locations.map((l) => l.state));
  const locPhrase = code.locations.length === 1
    ? `${code.locations[0].town}, ${code.locations[0].lga} in ${code.locations[0].state} State`
    : `${code.locationCount} areas across ${[...s].slice(0, 3).join(', ')}${s.size > 3 ? ' and more' : ''}`;
  return `Postal code ${code.code} is a valid Nigerian postcode used in ${locPhrase}. ` +
    `Verify ${code.code}, see all areas that use it, and learn how Nigerian postal codes work.`;
}
