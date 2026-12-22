export const fatihaReadings = [
  'Bismillahirrahmanirrahim',
  'Elhamdulillahi rabbil alemin',
  'Errahmanirrahim',
  'Maliki yevmiddin',
  'İyyake nağbudu ve iyyake nestağın',
  'İhdinessıratal müstakim',
  'Sıratallezine enamte aleyhim ğayril mağdubi aleyhim veleddallin',
]

export function formatTurkishReading(text) {
  const reading = text
    .replace(/\balhamdu\s+lillaahi\s+rabbil\s+['’]?aalameen\b/gi, 'Elhamdulillahi rabbil alemin')
    .replace(/\bar[-\s]?rahmaanir[-\s]?raheem\b/gi, 'Errahmanirrahim')
    .replace(/\bmaaliki\s+yawmid[-\s]?deen\b/gi, 'Maliki yevmiddin')
    .replace(/\biyyaaka\s+na['’]budu\s+wa\s+iyyaaka\s+nasta['’]een\b/gi, 'İyyake nağbudu ve iyyake nestağın')
    .replace(/\balḥamdu lillāhi\b/gi, 'Elhamdulillahi')
    .replace(/\brabbi alʿālamīna?\b/gi, 'rabbil alemin')
    .replace(/\biyyāka naʿbudu\b/gi, 'iyyake nağbudu')
    .replace(/\bwa iyyāka nastaʿīnu?\b/gi, 've iyyake nestağın')
    .replace(/\bmāliki yawmi alddīni?\b/gi, 'maliki yevmiddin')
    .replace(/\balrraḥmāni?\s+alrraḥīmi?\b/gi, 'errahmanirrahim')
    .replace(/[āâ]/gi, 'a')
    .replace(/[īî]/gi, 'i')
    .replace(/[ūû]/gi, 'u')
    .replace(/[ḥḫ]/gi, 'h')
    .replace(/[ṣ]/gi, 's')
    .replace(/[ḍ]/gi, 'd')
    .replace(/[ṭ]/gi, 't')
    .replace(/[ẓḏ]/gi, 'z')
    .replace(/[ṯ]/gi, 's')
    .replace(/[š]/gi, 'ş')
    .replace(/[ġ]/gi, 'ğ')
    .replace(/[ʿʻ]/g, 'ğ')
    .replace(/[ʾʼ']/g, '')
    .replace(/th/gi, 's')
    .replace(/dh/gi, 'z')
    .replace(/sh/gi, 'ş')
    .replace(/kh/gi, 'h')
    .replace(/gh/gi, 'ğ')
    .replace(/\bq/gi, 'k')
    .replace(/w/gi, 'v')
    .replace(/j/gi, 'c')
    .replace(/\balrra/gi, 'erra')
    .replace(/\balḥamdu\s+lillāhi\b/gi, 'elhamdulillahi')
    .replace(/\brabbi\s+alğalamina?\b/gi, 'rabbil alemin')
    .replace(/\byavmi\s+alddini?\b/gi, 'yevmiddin')
    .replace(/\bnastağinu?\b/gi, 'nestağın')
    .replace(/\bwa\b/gi, 've')
    .replace(/ee/gi, 'i')
    .replace(/oo/gi, 'u')
    .replace(/aa/gi, 'a')
    .replace(/([aeiou])\1+/gi, '$1')
    .replace(/\s+/g, ' ')
    .trim()

  return reading.charAt(0).toLocaleUpperCase('tr-TR') + reading.slice(1)
}
