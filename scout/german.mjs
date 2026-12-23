// Erkennt deutschsprachige Clans an ihren Texten und an der Sprache aus dem Wargaming-Clanportal.
// Grundsatz: Im Zweifel bleibt ein Clan drin. Ein bisher bekannter Clan fällt nur raus, wenn das
// Portal eine andere Sprache nennt UND der Text nicht überwiegend deutsch ist.
const list = s => new Set(s.trim().split(/\s+/));

// Bisherige Regel. Sie gilt weiter, solange das Portal für einen Clan nichts sagt.
const OLD_WORDS = [...list('und wir der die das ist nicht für fuer mit sind ein eine auf suchen spieler mitglieder spaß spass gefechte mikro uns euch bei auch oder zu wer teamspeak zusammen')];
const OLD_STRONG = /deutsch|german|\bdach\b|österreich|schweiz/i;

// Wörter, die (fast) nur im Deutschen vorkommen
const GERMAN = list(`
  und wir nicht für fuer mit sind eine einen einer eines einem auf suchen sucht spieler spielern mitspieler mitglieder mitglied spaß spass
  gefechte gefecht uns euch auch oder zusammen wer wenn dann noch immer mehr wird werden wurde kann können koennen haben hat ich sich nach
  zum zur aus als über ueber alle alles unser unsere unseren unserem unserer euer eure mal viel viele hier gemeinsam gemeinsames freunde freunden
  kein keine keinen ohne nur nichts durch gegen beim vom dem den des dass daß ist sein seid wie weil aber bitte bis einfach schon jeder jeden jede
  man muss müssen sollte sollten soll wollen will möchte mochten gerne gern gute guter gutes neue neuer aktive aktiven aktiver deutsche deutscher deutschen deutschsprachig deutschsprachige deutschsprachiger
  kameraden kameradschaft bruderschaft brüder brueder wölfe woelfe jäger jaeger ritter krieger truppe stahl eisen eiserne eisernes blut sieg siegen ehre tod kampf
  schwarze schwarzen alte alter weißer weisser alleine allein macht machen sagt gehts geht spielen spielt spiel zeit leben bier willkommen herzlich gesucht aufbau
  bollwerk vorstoß vorstöße scharmützel anwesenheitspflicht pflicht verpflichtung verpflichtungen voraussetzung voraussetzungen bewerbung bewerbungen regeln umgang ton jahre alt
  stark motto leute gemütlich gemütliche wochenende abends täglich taeglich`);
// Häufige Wörter anderer Sprachen, ohne solche, die es auch im Deutschen gibt
const FOREIGN = list(`
  the and you your our are for with not have has this that from they their who what when all any can clan's join looking players player only just more fun
  het een van wij zijn niet voor met ook naar maar geen onze ons spelers jullie zoek zoeken
  les des est nous vous pour avec pas une dans sur qui sont notre joueurs bienvenue tous plus
  il di che non per con sono una siamo della degli giocatori anche
  el los las que para con por una somos jugadores nuestro
  os não com uma para jogadores nosso
  jest nie się sie dla oraz jesteśmy klan graczy gramy tylko nas który aby
  je se jsme pro hráče klan nebo ale jen pouze sme pre
  és nem egy hogy vagy csak klán játékosok magyar
  si nu este pentru cu sunt clanul romani români
  på och att för inte som är vi det ikke til og med vores
  ve bir için ile bu olan ne biz klanımız
  mēs un ir kas ja ning meie on ei olemme sekä`);
for (const w of GERMAN) FOREIGN.delete(w);
// Deutsche Wortstämme in Clannamen, auch zusammengeschrieben („Panzerknacker“, „Wolfsrudel“)
const NAME_ROOT = /panzer|deutsch|german|austria|österreich|schweiz|bayer|bayri|sachsen|preu(ß|ss)en|franken|schwaben|hessen|westfal|berlin|hamburg|münchen|köln|ruhrpott|bruder|brüder|wölf|wolfsr|rudel|krieger|jäger|jaeger|ritter|truppe|geschwader|kompanie|abteilung|stahl|eisen|ketten|freunde|kameraden|legion der|kommando|bataillon|division\b.*\b[a-z]+(er|en)\b|^(die|der|das|ein|eine) |sch(w|l|m|n|r)|ung\b|heit\b|keit\b|lich\b/i;

const CYRILLIC = /[\u0400-\u04ff]/g;
export function textSignals(c) {
  const raw = `${c.name || ''} ${c.motto || ''} ${c.description || ''}`.replace(/https?:\/\/\S+/g, ' ');
  const t = raw.toLowerCase();
  const words = t.split(/[^\p{L}]+/u).filter(w => w.length > 1);
  const distinct = new Set(words);
  let de = 0, other = 0, deAll = 0, otherAll = 0;
  for (const w of distinct) { if (GERMAN.has(w)) de++; else if (FOREIGN.has(w)) other++; }
  for (const w of words) { if (GERMAN.has(w)) deAll++; else if (FOREIGN.has(w)) otherAll++; }
  const letters = (raw.match(/\p{L}/gu) || []).length, cyr = (raw.match(CYRILLIC) || []).length;
  const oldTokens = new Set(t.split(/[^a-zäöüß]+/));
  const oldHits = OLD_WORDS.filter(w => oldTokens.has(w)).length;
  return {
    de, other,
    share: deAll + otherAll ? deAll / (deAll + otherAll) : 0,
    cyrillic: letters ? cyr / letters : 0,
    old: OLD_STRONG.test(t) || oldHits >= 4 || (oldHits >= 2 && /[äöüß]/.test(t)),
    name: NAME_ROOT.test(c.name || ''),
  };
}

// Portal-Eintrag: undefined = noch nicht abgefragt, '' = Clan hat keine Sprache eingestellt, sonst z. B. 'de,en'
export function isGermanClan(c, langs, known = false) {
  const s = textSignals(c);
  const mostlyGerman = s.de >= 3 && s.share >= .7 && s.cyrillic < .3;
  const byText = s.old || (s.de >= 2 && s.share >= .6 && s.cyrillic < .3);
  if (!langs) return byText || known;
  const l = langs.split(',');
  if (!l.includes('de')) return mostlyGerman;
  if (l.every(x => x === 'de' || x === 'en')) return true;
  // Mehrsprachig eingestellt (z. B. de,ru,uk): zählt nur mit einem deutschen Hinweis im Text
  return byText || known || s.de > 0;
}

export const LANG_REFRESH_DAYS = 60;
// Reihenfolge der Portal-Abfragen: 0 = bekannt, aber Text verdächtig fremd, danach nach Trefferaussicht, 5 = bekannt und
// Text klar deutsch (nur noch Bestätigung); null = nicht nötig
export function portalPriority(c, known = false) {
  const s = textSignals(c), n = c.members_count || 0;
  if (known || s.old) return s.share < .6 || s.cyrillic >= .3 ? 0 : 5;
  if (n <= 3) return null;
  if (s.de && s.share >= .6 && s.cyrillic < .3) return 1;
  if (s.name && s.cyrillic < .3) return 1;
  if (n < 15 || s.cyrillic >= .3) return null;
  if (!s.other) return 2; // kaum Text: Sprache lässt sich nur im Portal klären
  if (s.de) return 3;
  return n >= 30 ? 4 : null; // größere deutsche Clans mit rein englischem Text
}
export function portalQueue(clans, cache, day, known = new Set()) {
  return clans.map(c => ({ c, p: portalPriority(c, known.has(c.clan_id)) }))
    .filter(x => x.p !== null && !(day - (cache[x.c.clan_id]?.[0] ?? -Infinity) < LANG_REFRESH_DAYS))
    .sort((a, b) => a.p - b.p || (b.c.members_count || 0) - (a.c.members_count || 0) || a.c.clan_id - b.c.clan_id)
    .map(x => x.c.clan_id);
}
// Antwort von /clans/wot/<id>/api/claninfo/ -> 'de,en', '' (nichts eingestellt) oder null (unbrauchbar)
export function parseLanguages(j) {
  if (!j?.clanview?.clan || !Array.isArray(j.clanview.profiles)) return null;
  const list = j.clanview.profiles.find(p => p?.type === 'clan')?.languages_list;
  return Array.isArray(list) ? list.filter(x => /^[a-z]{2,3}$/.test(x)).sort().join(',') : '';
}
