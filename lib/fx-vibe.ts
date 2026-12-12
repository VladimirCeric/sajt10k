import {cyrToLat} from '@/lib/translit';
// Koja animacija ide uz muzički specijal: bira se po rečima iz naslova (naslovi se menjaju svake nedelje).
export type MusicVibe='vinyl'|'world'|'rock'|'disco'|'electro'|'hiphop'|'chill'|'music';
const RULES:Array<[MusicVibe,RegExp]>=[
 ['disco',/disco|disko|boogie|plesn/],
 ['hiphop',/hip.?hop|rap\b|trap|r.?n.?b|r&b/],
 ['electro',/elektro|electro|techno|tehno|house|edm|trance|drum|bass|dj/],
 ['chill',/indie|chill|dream|ambient|lo.?fi|akust|acoust|mirn|lagan/],
 ['world',/world|svet|blisk|istok|orijent|orient|arap|arab|balkan|etno|ethno|folk|narod|gipsy|trubac/],
 ['rock',/rok|rock|metal|punk|pank|grunge|gitar/],
 ['vinyl',/retro|soul|bluz|blues|jazz|dzez|funk|klasic|oldies|60|70|motown|rege|reggae|swing/],
];
export function musicVibe(title:string):MusicVibe{
 const t=cyrToLat(title).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'dj');
 return RULES.find(([,re])=>re.test(t))?.[0]??'music';
}

// Pejzaž uz zvuk noći: bira se po rečima iz naslova.
export type NightScene='n-rain'|'n-whale'|'n-forest'|'n-river'|'n-jungle'|'n-volcano'|'n-mars'|'n-brown'|'n-stars'|'night';
const NIGHT:Array<[NightScene,RegExp]>=[
 ['n-brown',/braon|brown|sum\b|noise/],
 ['n-whale',/kit|whale|okean|ocean/],
 ['n-jungle',/gvajan|guyan|amazon|zab|dzungl|jungle|tropi/],
 ['n-rain',/kis|rain|oluj|grom/],
 ['n-forest',/sum[ae]|forest|cvrc|sov/],
 ['n-river',/rek|visla|river|potok|vod/],
 ['n-volcano',/vulkan|volcano|lava|jasur/],
 ['n-mars',/mars|svemir|space|stanic/],
];
export function nightScene(title:string,text=''):NightScene{ // prvo naslov, pa opis; ako ništa ne odgovara: mesec i zvezde
 const pick=(x:string)=>{const t=cyrToLat(x).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'dj');
 return NIGHT.find(([,re])=>re.test(t))?.[0]};
 return pick(title)??pick(text)??'n-stars';
}
