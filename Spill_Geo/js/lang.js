// Lang: localization layer.
// Two independent settings:
//   • Interface language (UI): English or Norwegian bokmål. Controls all
//     buttons, labels, feedback and question sentences.
//   • Name languages: which language(s) geographical names are shown in
//     (English, Norwegian or both).
// English names stay the canonical keys for all internal logic and answer
// checking. Any name without a translation falls back to English.
const Lang = (() => {
  const GLOBAL_KEY = 'geoquiz-langs';
  const UI_KEY     = 'geoquiz-ui-lang';

  // Ordered list of supported languages. Add more here later.
  const LANGS = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'no', label: 'Norsk', flag: '🇳🇴' }
  ];
  // Fixed display order (English always first when multiple are active).
  const ORDER = LANGS.map(l => l.code);

  const DICTS = { en: {}, no: {} };
  let ALIASES = {};
  let _loaded = false;
  let _loading = null;
  let _rx = null;         // compiled regex of translatable English names
  let _rxKeys = [];

  // ── Interface strings ─────────────────────────────────────
  // Keys missing in 'no' fall back to 'en'. Use {param} placeholders.
  const UI = {
    en: {
      'doc.title': 'GeoQuiz – Learn World Geography',
      'start.subtitle': 'How well do you know our planet?',
      'start.uiLang': 'Language:',
      'start.namesIn': 'Names shown in:',
      'mode.norway': 'Norway',
      'mode.norway.desc': 'Counties, mountains, fjords & cities',
      'mode.world': 'World',
      'mode.world.desc': 'Countries, capitals, flags & maps',
      'mode.usa': 'United States',
      'mode.usa.desc': 'States, capitals & major cities',
      'mode.fillmap': 'Fill the Map',
      'mode.fillmap.desc': 'Colour every country, state, Norwegian county or municipality, or Haugesund street until the map is full',
      'mode.study': 'Study',
      'mode.study.desc': 'Browse & flashcards for all topics',

      'common.back': '← Back',
      'common.loading': 'Loading…',
      'common.start': 'Start →',
      'common.next': 'Next →',
      'common.quit': '✕ Quit',
      'common.quitTitle': 'Quit game',
      'common.playAgain': 'Play Again',
      'common.home': '🏠 Home',
      'common.pts': '{n} pts',
      'common.loadFailed': 'Failed to load data. Please check your internet connection and try again.',

      'settings.title': 'Settings',
      'settings.title.norway': '🇳🇴 Norway Settings',
      'settings.title.usa': '🇺🇸 United States Settings',
      'settings.title.world': '🌍 World Settings',
      'settings.categories': 'Categories',
      'settings.selectAll': 'Select All',
      'settings.deselectAll': 'Deselect All',
      'settings.namesLang': 'Language of names',
      'settings.namesHint': 'Tick both to show English first, then Norwegian.',
      'settings.difficulty': 'Difficulty',
      'settings.continent': 'Continent',
      'settings.timer': 'Timer per Question',
      'settings.timerOff': 'Off',
      'settings.count': 'Number of Questions',
      'settings.startQuiz': 'Start Quiz →',
      'settings.noCategory': 'Please select at least one category.',
      'settings.notEnough': 'Not enough questions for the selected options. Try adding more categories or changing difficulty.',
      'diff.easy': 'Easy',
      'diff.medium': 'Medium',
      'diff.hard': 'Hard',
      'diff.hint.easy': 'Easy: well-known countries and landmarks.',
      'diff.hint.medium': 'Medium: common countries and landmarks.',
      'diff.hint.hard': 'Hard: all countries, free-text capitals.',
      'cont.all': '🌍 All',
      'cont.Europe': 'Europe',
      'cont.Asia': 'Asia',
      'cont.Africa': 'Africa',
      'cont.North America': 'N. America',
      'cont.South America': 'S. America',
      'cont.Oceania': 'Oceania',

      'catLabel.capitals': '🗺️ Countries & Capitals',
      'catLabel.flags': '🚩 Flags',
      'catLabel.currencies': '💰 Currencies',
      'catLabel.languages': '🗣️ Languages',
      'catLabel.mountainsRivers': '⛰️ Mountains & Rivers',
      'catLabel.mountains': '⛰️ Mountains',
      'catLabel.lakes': '💧 Lakes',
      'catLabel.map': '📍 Locate on Map',
      'catLabel.counties': '🏛️ Counties (Fylker)',
      'catLabel.fjords': '🌊 Fjords',
      'catLabel.cities': '🏙️ Cities',
      'catLabel.states': '🏖️ States & Capitals',
      'catLabel.usCities': '🏙️ Major Cities',

      'cat.Capitals': 'Capitals',
      'cat.Flags': 'Flags',
      'cat.Currencies': 'Currencies',
      'cat.Languages': 'Languages',
      'cat.Mountains': 'Mountains',
      'cat.Lakes': 'Lakes',
      'cat.Rivers': 'Rivers',
      'cat.Map': 'Map',
      'cat.Counties': 'Counties',
      'cat.Fjords': 'Fjords',
      'cat.Cities': 'Cities',
      'cat.States': 'States',

      'q.capitalOf': 'What is the capital of {country}?',
      'q.countryOfCapital': 'Which country has "{capital}" as its capital?',
      'q.countryOfCapitalT': 'Which country or territory has "{capital}" as its capital?',
      'q.nameCapital': 'Name the capital of {country}.',
      'q.flag': 'Which country does this flag belong to?',
      'q.flagT': 'Which country or territory does this flag belong to?',
      'q.currency': 'What is the currency of {country}?',
      'q.language': 'What is the official language of {country}?',
      'q.mountainCountries': 'In which country (or countries) is {name} located?',
      'q.mountainCountry': 'In which country is {name} located?',
      'q.highestIn': 'What is the highest mountain in {continent}?',
      'q.largestLakeIn': 'What is the largest lake in {continent}?',
      'q.lakeContinent': 'On which continent is {name} located?',
      'q.longestRiverIn': 'What is the longest river in {continent}?',
      'q.riverContinent': 'On which continent does the {name} flow?',
      'q.clickOn': 'Click on {name} on the map.',
      'q.countyCenter': 'What is the administrative center of {county}?',
      'q.countyOfCenter': 'Which county has "{center}" as its administrative center?',
      'q.highestNorway': 'What is the highest mountain in Norway?',
      'q.howTall': 'How tall is {name}?',
      'q.largestLakeNorway': 'What is the largest lake in Norway?',
      'q.lakeCounty': 'In which county is the lake {name} located?',
      'q.longestFjord': 'What is the longest fjord in Norway?',
      'q.inCounty': 'In which county is {name} located?',
      'q.largestCityIn': 'Which city is the largest in {county}?',
      'q.stateCapital': 'What is the capital of {state}?',
      'q.stateOfCapital': 'Which state has "{capital}" as its capital?',
      'q.cityState': 'In which state is {name} located?',

      'quiz.placeholder': 'Type your answer…',
      'quiz.submit': 'Submit',
      'quiz.imageAlt': 'Question image',
      'fb.correct': 'Correct!',
      'fb.wrong': 'Wrong. The answer is: {answer}',
      'fb.timeUp': 'Time up! The answer is: {answer}',
      'map.locate': '📍 Locate on Map',
      'map.correct': 'Correct! That is {name}.',
      'map.wrong': 'Wrong. You clicked {clicked}. The correct answer is {name}.',
      'map.wrongState': 'Wrong — you clicked {clicked}. The correct state was {name}.',
      'map.wrongStateNone': 'Wrong. The correct state was {name}.',
      'map.foundIt': '✓ Found it! Now answer:',
      'map.capitalCorrect': 'Correct — the capital is {name}!',
      'map.capitalWrong': 'Wrong. The capital is {name}.',

      'res.points': '{score} / {max} points',
      'res.accuracy': '{correct} of {total} correct ({pct}%)',
      'res.statAccuracy': 'Accuracy',
      'res.statCorrect': 'Correct',
      'res.statPoints': 'Points',
      'res.missed': 'Missed Questions',
      'res.missedNone': 'Missed Questions (none — perfect!)',
      'res.missedN': 'Missed Questions ({n})',
      'res.yourAnswer': 'Your answer: {answer}',
      'res.timeout': '(time ran out)',
      'res.correctAnswer': 'Correct: {answer}',
      'res.changeMode': 'Change Mode',
      'res.best': 'Best Scores',
      'hs.mode.world': 'World',
      'hs.mode.norway': 'Norway',
      'hs.mode.usa': 'USA',

      'fm.title': '🗺️ Fill the Map',
      'fm.intro': 'Colour in every region one by one. Correct picks turn green and stay filled; a wrong pick reveals the target in red. Keep going until the whole map is full.',
      'fm.whatToFill': 'What to fill',
      'fm.scope.world': '🌍 World countries',
      'fm.scope.continent': '🧭 One continent',
      'fm.scope.usa': '🇺🇸 US states',
      'fm.scope.norway': '🇳🇴 Counties of Norway',
      'fm.scope.kommuner': '🏡 Municipalities of Norway',
      'fm.county': 'County',
      'fm.allCounties': 'All of Norway',
      'fm.scope.sentrum': '🏙️ Haugesund sentrum streets',
      'fm.scope.kommune': '🏘️ All Haugesund kommune streets',
      'fm.streetHint': 'The map shows buildings, parks, water and landmarks for orientation — street names stay hidden. Zoom in to hit the streets more easily. Sentrum has about 60 streets; the whole kommune has 500+. Map data © OpenStreetMap contributors.',
      'fm.practiceHelp': 'Practice help',
      'fm.showLabels': '🏷️ Show names on the map',
      'fm.showLabelsHint': "Each region's name appears once you've picked it — right or wrong.",
      'fm.find': '🗺️ Fill the Map — find:',
      'fm.startOver': '↻ Start Over',
      'fm.continue': 'Continue →',
      'fm.complete': 'Map complete!',
      'fm.practiceMissed': '🎯 Practice the ones you missed',
      'fm.loadFailed': 'Failed to load map data. Please check your connection and try again.',
      'fm.picked': 'You picked <b>{clicked}</b>. <b>{target}</b> is shown in <span style="color:var(--error)">red</span>.',
      'fm.filled': '{done} / {total} filled',
      'fm.done': '✓ Done!',
      'fm.stats': '<b>{correct}</b> of <b>{total}</b> found on the first try ({pct}%)',
      'fm.statsMissed': '{n} revealed after a wrong pick',

      'study.title': 'Study',
      'study.world': '🌍 World',
      'study.usa': '🇺🇸 USA',
      'study.norway': '🇳🇴 Norway',
      'study.browse': '📋 Browse',
      'study.flash': '🃏 Flashcards',
      'study.map': '🗺️ Map',
      'study.counties': '🏛️ Counties',
      'study.mountains': '⛰️ Mountains',
      'study.lakes': '💧 Lakes',
      'study.fjords': '🌊 Fjords',
      'study.cities': '🏙️ Cities',
      'study.search': 'Search…',
      'study.tapReveal': 'Tap card to reveal answer',
      'study.tapQuestion': 'Tap card to show question',
      'study.prev': '← Prev',
      'study.shuffle': '🔀 Shuffle',
      'study.mapTip': 'Click a country or state for details · Scroll or pinch to zoom',
      'study.loadFailed': 'Failed to load data. Please check your connection.',
      'study.noCards': 'No cards',
      'study.allContinents': '🌍 All Continents',
      'study.allRegions': '🇺🇸 All Regions',
      'study.ft.flagName': '🚩 Flag → Country',
      'study.ft.nameCapital': '🗺️ Country → Capital',
      'study.ft.flagCapital': '🚩 Flag → Capital',
      'study.ft.nameCurrency': '💰 Country → Currency',
      'study.ft.stateCapital': '🏛️ State → Capital',
      'study.ft.capitalState': '🏛️ Capital → State',
      'study.ft.stateAbbr': '🔤 State → Abbreviation',
      'study.whichCountry': 'Which country?',
      'study.whatCapital': 'What is the capital?',
      'study.capital': 'Capital',
      'study.currency': 'Currency',
      'study.capitalOfWhich': 'Capital of which state?',
      'study.abbr': 'Abbreviation',
      'study.whichRegion': 'Which region?',
      'study.center': 'Administrative centre: {name}',
      'study.depth': 'Depth: {n} m',
      'study.depthShort': '{n} m depth',
      'study.maxDepth': 'Max depth: {n} m',
      'study.population': 'Population',
      'study.territory': 'Territory of {country}',
      'study.disputed': 'Disputed territory',
      'study.partial': 'Partially recognised state',
      'study.partialCapital': 'Partially recognised state · capital disputed (seat of government: Ramallah)',

      // Fixed terms (regions) shown in the interface language
      'term.Eastern Norway': 'Eastern Norway',
      'term.Southern Norway': 'Southern Norway',
      'term.Western Norway': 'Western Norway',
      'term.Northern Norway': 'Northern Norway',
      'term.Trøndelag': 'Trøndelag',
      'term.Northeast': 'Northeast',
      'term.South': 'South',
      'term.Midwest': 'Midwest',
      'term.West': 'West',
    },
    no: {
      'doc.title': 'GeoQuiz – Lær geografi',
      'start.subtitle': 'Hvor godt kjenner du planeten vår?',
      'start.uiLang': 'Språk:',
      'start.namesIn': 'Navn vises på:',
      'mode.norway': 'Norge',
      'mode.norway.desc': 'Fylker, fjell, fjorder og byer',
      'mode.world': 'Verden',
      'mode.world.desc': 'Land, hovedsteder, flagg og kart',
      'mode.usa': 'USA',
      'mode.usa.desc': 'Delstater, hovedsteder og storbyer',
      'mode.fillmap': 'Fyll kartet',
      'mode.fillmap.desc': 'Fargelegg alle land, delstater, fylker, kommuner eller gater i Haugesund til kartet er fullt',
      'mode.study': 'Lær',
      'mode.study.desc': 'Bla gjennom og øv med kort for alle temaer',

      'common.back': '← Tilbake',
      'common.loading': 'Laster…',
      'common.start': 'Start →',
      'common.next': 'Neste →',
      'common.quit': '✕ Avslutt',
      'common.quitTitle': 'Avslutt spillet',
      'common.playAgain': 'Spill igjen',
      'common.home': '🏠 Hjem',
      'common.pts': '{n} p',
      'common.loadFailed': 'Kunne ikke laste data. Sjekk internettforbindelsen og prøv igjen.',

      'settings.title': 'Innstillinger',
      'settings.title.norway': '🇳🇴 Innstillinger – Norge',
      'settings.title.usa': '🇺🇸 Innstillinger – USA',
      'settings.title.world': '🌍 Innstillinger – Verden',
      'settings.categories': 'Kategorier',
      'settings.selectAll': 'Velg alle',
      'settings.deselectAll': 'Fjern alle',
      'settings.namesLang': 'Språk for navn',
      'settings.namesHint': 'Kryss av begge for å vise engelsk først, deretter norsk.',
      'settings.difficulty': 'Vanskelighetsgrad',
      'settings.continent': 'Verdensdel',
      'settings.timer': 'Tid per spørsmål',
      'settings.timerOff': 'Av',
      'settings.count': 'Antall spørsmål',
      'settings.startQuiz': 'Start quiz →',
      'settings.noCategory': 'Velg minst én kategori.',
      'settings.notEnough': 'Ikke nok spørsmål med disse valgene. Velg flere kategorier eller en annen vanskelighetsgrad.',
      'diff.easy': 'Lett',
      'diff.medium': 'Middels',
      'diff.hard': 'Vanskelig',
      'diff.hint.easy': 'Lett: kjente land og steder.',
      'diff.hint.medium': 'Middels: vanlige land og steder.',
      'diff.hint.hard': 'Vanskelig: alle land, og du skriver hovedstaden selv.',
      'cont.all': '🌍 Alle',
      'cont.Europe': 'Europa',
      'cont.Asia': 'Asia',
      'cont.Africa': 'Afrika',
      'cont.North America': 'Nord-Amerika',
      'cont.South America': 'Sør-Amerika',
      'cont.Oceania': 'Oseania',

      'catLabel.capitals': '🗺️ Land og hovedsteder',
      'catLabel.flags': '🚩 Flagg',
      'catLabel.currencies': '💰 Valuta',
      'catLabel.languages': '🗣️ Språk',
      'catLabel.mountainsRivers': '⛰️ Fjell og elver',
      'catLabel.mountains': '⛰️ Fjell',
      'catLabel.lakes': '💧 Innsjøer',
      'catLabel.map': '📍 Finn på kartet',
      'catLabel.counties': '🏛️ Fylker',
      'catLabel.fjords': '🌊 Fjorder',
      'catLabel.cities': '🏙️ Byer',
      'catLabel.states': '🏖️ Delstater og hovedsteder',
      'catLabel.usCities': '🏙️ Storbyer',

      'cat.Capitals': 'Hovedsteder',
      'cat.Flags': 'Flagg',
      'cat.Currencies': 'Valuta',
      'cat.Languages': 'Språk',
      'cat.Mountains': 'Fjell',
      'cat.Lakes': 'Innsjøer',
      'cat.Rivers': 'Elver',
      'cat.Map': 'Kart',
      'cat.Counties': 'Fylker',
      'cat.Fjords': 'Fjorder',
      'cat.Cities': 'Byer',
      'cat.States': 'Delstater',

      'q.capitalOf': 'Hva er hovedstaden i {country}?',
      'q.countryOfCapital': 'Hvilket land har «{capital}» som hovedstad?',
      'q.countryOfCapitalT': 'Hvilket land eller område har «{capital}» som hovedstad?',
      'q.nameCapital': 'Skriv hovedstaden i {country}.',
      'q.flag': 'Hvilket land har dette flagget?',
      'q.flagT': 'Hvilket land eller område har dette flagget?',
      'q.currency': 'Hvilken valuta brukes i {country}?',
      'q.language': 'Hva er det offisielle språket i {country}?',
      'q.mountainCountries': 'I hvilket land (eller hvilke land) ligger {name}?',
      'q.mountainCountry': 'I hvilket land ligger {name}?',
      'q.highestIn': 'Hva er det høyeste fjellet i {continent}?',
      'q.largestLakeIn': 'Hva er den største innsjøen i {continent}?',
      'q.lakeContinent': 'I hvilken verdensdel ligger {name}?',
      'q.longestRiverIn': 'Hva er den lengste elva i {continent}?',
      'q.riverContinent': 'I hvilken verdensdel renner {name}?',
      'q.clickOn': 'Klikk på {name} på kartet.',
      'q.countyCenter': 'Hva er administrasjonssenteret i {county}?',
      'q.countyOfCenter': 'Hvilket fylke har «{center}» som administrasjonssenter?',
      'q.highestNorway': 'Hva er Norges høyeste fjell?',
      'q.howTall': 'Hvor høy er {name}?',
      'q.largestLakeNorway': 'Hva er Norges største innsjø?',
      'q.lakeCounty': 'I hvilket fylke ligger innsjøen {name}?',
      'q.longestFjord': 'Hva er Norges lengste fjord?',
      'q.inCounty': 'I hvilket fylke ligger {name}?',
      'q.largestCityIn': 'Hvilken by er størst i {county}?',
      'q.stateCapital': 'Hva er hovedstaden i {state}?',
      'q.stateOfCapital': 'Hvilken delstat har «{capital}» som hovedstad?',
      'q.cityState': 'I hvilken delstat ligger {name}?',

      'quiz.placeholder': 'Skriv svaret ditt…',
      'quiz.submit': 'Svar',
      'quiz.imageAlt': 'Bilde til spørsmålet',
      'fb.correct': 'Riktig!',
      'fb.wrong': 'Feil. Riktig svar er: {answer}',
      'fb.timeUp': 'Tiden er ute! Riktig svar er: {answer}',
      'map.locate': '📍 Finn på kartet',
      'map.correct': 'Riktig! Det er {name}.',
      'map.wrong': 'Feil. Du klikket på {clicked}. Riktig svar er {name}.',
      'map.wrongState': 'Feil – du klikket på {clicked}. Riktig delstat var {name}.',
      'map.wrongStateNone': 'Feil. Riktig delstat var {name}.',
      'map.foundIt': '✓ Funnet! Svar nå på dette:',
      'map.capitalCorrect': 'Riktig – hovedstaden er {name}!',
      'map.capitalWrong': 'Feil. Hovedstaden er {name}.',

      'res.points': '{score} / {max} poeng',
      'res.accuracy': '{correct} av {total} riktige ({pct} %)',
      'res.statAccuracy': 'Treffsikkerhet',
      'res.statCorrect': 'Riktige',
      'res.statPoints': 'Poeng',
      'res.missed': 'Feil svar',
      'res.missedNone': 'Feil svar (ingen – perfekt!)',
      'res.missedN': 'Feil svar ({n})',
      'res.yourAnswer': 'Ditt svar: {answer}',
      'res.timeout': '(tiden gikk ut)',
      'res.correctAnswer': 'Riktig svar: {answer}',
      'res.changeMode': 'Bytt modus',
      'res.best': 'Beste resultater',
      'hs.mode.world': 'Verden',
      'hs.mode.norway': 'Norge',
      'hs.mode.usa': 'USA',

      'fm.title': '🗺️ Fyll kartet',
      'fm.intro': 'Fargelegg områdene ett etter ett. Riktige valg blir grønne og blir stående; et feil valg viser det riktige området i rødt. Fortsett til hele kartet er fylt.',
      'fm.whatToFill': 'Hva skal fylles',
      'fm.scope.world': '🌍 Verdens land',
      'fm.scope.continent': '🧭 Én verdensdel',
      'fm.scope.usa': '🇺🇸 USAs delstater',
      'fm.scope.norway': '🇳🇴 Norges fylker',
      'fm.scope.kommuner': '🏡 Norges kommuner',
      'fm.county': 'Fylke',
      'fm.allCounties': 'Hele Norge',
      'fm.scope.sentrum': '🏙️ Gater i Haugesund sentrum',
      'fm.scope.kommune': '🏘️ Alle gater i Haugesund kommune',
      'fm.streetHint': 'Kartet viser bygninger, parker, vann og landemerker som hjelp – gatenavnene er skjult. Zoom inn for å treffe gatene lettere. Sentrum har rundt 60 gater; hele kommunen har over 500. Kartdata © OpenStreetMap-bidragsytere.',
      'fm.practiceHelp': 'Øvingshjelp',
      'fm.showLabels': '🏷️ Vis navn på kartet',
      'fm.showLabelsHint': 'Navnet på hvert område vises når du har valgt det – riktig eller feil.',
      'fm.find': '🗺️ Fyll kartet – finn:',
      'fm.startOver': '↻ Start på nytt',
      'fm.continue': 'Fortsett →',
      'fm.complete': 'Kartet er fullt!',
      'fm.practiceMissed': '🎯 Øv på dem du bommet på',
      'fm.loadFailed': 'Kunne ikke laste kartdata. Sjekk forbindelsen og prøv igjen.',
      'fm.picked': 'Du valgte <b>{clicked}</b>. <b>{target}</b> er vist i <span style="color:var(--error)">rødt</span>.',
      'fm.filled': '{done} / {total} fylt',
      'fm.done': '✓ Ferdig!',
      'fm.stats': '<b>{correct}</b> av <b>{total}</b> funnet på første forsøk ({pct} %)',
      'fm.statsMissed': '{n} vist etter feil valg',

      'study.title': 'Lær',
      'study.world': '🌍 Verden',
      'study.usa': '🇺🇸 USA',
      'study.norway': '🇳🇴 Norge',
      'study.browse': '📋 Bla gjennom',
      'study.flash': '🃏 Kort',
      'study.map': '🗺️ Kart',
      'study.counties': '🏛️ Fylker',
      'study.mountains': '⛰️ Fjell',
      'study.lakes': '💧 Innsjøer',
      'study.fjords': '🌊 Fjorder',
      'study.cities': '🏙️ Byer',
      'study.search': 'Søk…',
      'study.tapReveal': 'Trykk på kortet for å se svaret',
      'study.tapQuestion': 'Trykk på kortet for å se spørsmålet',
      'study.prev': '← Forrige',
      'study.shuffle': '🔀 Stokk',
      'study.mapTip': 'Klikk på et land eller en delstat for detaljer · Rull eller knip for å zoome',
      'study.loadFailed': 'Kunne ikke laste data. Sjekk forbindelsen.',
      'study.noCards': 'Ingen kort',
      'study.allContinents': '🌍 Alle verdensdeler',
      'study.allRegions': '🇺🇸 Alle regioner',
      'study.ft.flagName': '🚩 Flagg → land',
      'study.ft.nameCapital': '🗺️ Land → hovedstad',
      'study.ft.flagCapital': '🚩 Flagg → hovedstad',
      'study.ft.nameCurrency': '💰 Land → valuta',
      'study.ft.stateCapital': '🏛️ Delstat → hovedstad',
      'study.ft.capitalState': '🏛️ Hovedstad → delstat',
      'study.ft.stateAbbr': '🔤 Delstat → forkortelse',
      'study.whichCountry': 'Hvilket land?',
      'study.whatCapital': 'Hva er hovedstaden?',
      'study.capital': 'Hovedstad',
      'study.currency': 'Valuta',
      'study.capitalOfWhich': 'Hovedstad i hvilken delstat?',
      'study.abbr': 'Forkortelse',
      'study.whichRegion': 'Hvilken landsdel?',
      'study.center': 'Administrasjonssenter: {name}',
      'study.depth': 'Dybde: {n} m',
      'study.depthShort': '{n} m dyp',
      'study.maxDepth': 'Største dybde: {n} m',
      'study.population': 'Innbyggere',
      'study.territory': 'Område under {country}',
      'study.disputed': 'Omstridt område',
      'study.partial': 'Delvis anerkjent stat',
      'study.partialCapital': 'Delvis anerkjent stat · omstridt hovedstad (regjeringssete: Ramallah)',

      'term.Eastern Norway': 'Østlandet',
      'term.Southern Norway': 'Sørlandet',
      'term.Western Norway': 'Vestlandet',
      'term.Northern Norway': 'Nord-Norge',
      'term.Trøndelag': 'Trøndelag',
      'term.Northeast': 'Nordøst',
      'term.South': 'Sør',
      'term.Midwest': 'Midtvesten',
      'term.West': 'Vest',
    },
  };

  const _uiListeners = [];

  async function load() {
    if (_loaded) return;
    if (_loading) return _loading;
    _loading = (async () => {
      const [dict, aliases] = await Promise.all([
        _fetchMap('data/i18n-no.json'),
        _fetchMap('data/aliases.json'),
      ]);
      DICTS.no = dict;
      ALIASES = aliases;
      _loaded = true;
      _buildRegex();
    })();
    return _loading;
  }

  async function _fetchMap(path) {
    try {
      const res = await fetch(path);
      const raw = await res.json();
      const map = {};
      for (const k of Object.keys(raw)) {
        if (k.startsWith('_')) continue; // skip metadata like "_comment"
        map[k] = raw[k];
      }
      return map;
    } catch (e) {
      console.warn('Lang: failed to load', path, e);
      return {};
    }
  }

  function _buildRegex() {
    // Longest keys first so multi-word names win over their prefixes.
    _rxKeys = Object.keys(DICTS.no).sort((a, b) => b.length - a.length);
    if (!_rxKeys.length) { _rx = null; return; }
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Use letter-boundaries so we do not match inside larger words.
    _rx = new RegExp('(?<![\\p{L}])(' + _rxKeys.map(esc).join('|') + ')(?![\\p{L}])', 'gu');
  }

  function _toLang(en, code) {
    if (code === 'en') return en;
    const d = DICTS[code];
    if (!d) return null;
    if (d[en]) return d[en];
    // Compound values such as "Nepal/China" or "Arabic / French"
    const m = en.match(/\s*\/\s*/);
    if (m) {
      const sep = m[0];
      const parts = en.split(sep);
      if (parts.some(p => d[p])) return parts.map(p => d[p] || p).join(sep);
    }
    return null;
  }

  // Norwegian form of an English name, or null.
  function toNo(en) {
    return _toLang(en, 'no');
  }

  // All accepted spellings of a canonical English name (excluding itself).
  function aliases(en) {
    const out = [];
    const no = toNo(en);
    if (no) out.push(no);
    for (const a of (ALIASES[en] || [])) out.push(a);
    return out;
  }

  function normActive(active) {
    if (!Array.isArray(active) || !active.length) return ['en'];
    const set = active.slice();
    return ORDER.filter(c => set.includes(c));
  }

  // Display a single English name in the active languages.
  function name(en, active) {
    if (en == null) return en;
    en = String(en);
    const langs = normActive(active);
    const parts = [];
    for (const code of langs) {
      const v = _toLang(en, code);
      if (v && !parts.some(p => p.toLowerCase() === v.toLowerCase())) parts.push(v);
    }
    if (!parts.length) return en; // e.g. only 'no' active but no translation
    if (parts.length === 1) return parts[0];
    return parts[0] + ' (' + parts.slice(1).join(' / ') + ')';
  }

  // Replace every known English name inside a free-text string.
  function dispText(text, active) {
    if (typeof text !== 'string') return text;
    const langs = normActive(active);
    if (langs.length === 1 && langs[0] === 'en') return text; // fast path
    if (!_rx) return text;
    _rx.lastIndex = 0;
    return text.replace(_rx, (m) => name(m, langs));
  }

  // ── Interface language ────────────────────────────────────

  function _defaultUi() {
    const nav = (navigator.language || '').toLowerCase();
    return /^(nb|nn|no)\b/.test(nav) ? 'no' : 'en';
  }

  function getUi() {
    try {
      const v = localStorage.getItem(UI_KEY);
      if (v && UI[v]) return v;
    } catch (_) { /* ignore */ }
    return _defaultUi();
  }

  function setUi(code) {
    if (!UI[code]) return;
    try { localStorage.setItem(UI_KEY, code); } catch (_) { /* ignore */ }
    applyStatic();
    _uiListeners.forEach(fn => { try { fn(code); } catch (e) { console.error(e); } });
  }

  function onUiChange(fn) { _uiListeners.push(fn); }

  // Translate an interface string. Missing keys fall back to English, then to the key.
  function t(key, params) {
    const ui = getUi();
    let s = (UI[ui] && UI[ui][key]) ?? UI.en[key] ?? key;
    if (params) s = s.replace(/\{(\w+)\}/g, (m, p) => (p in params ? String(params[p]) : m));
    return s;
  }

  // Fixed term (e.g. a region) in the interface language.
  function term(en) {
    if (en == null) return en;
    const v = t('term.' + en);
    return v === 'term.' + en ? en : v;
  }

  // Build a question sentence from its template. String params are names and
  // are shown in the active name languages; numbers are inserted as-is.
  function question(q, active) {
    if (!q) return '';
    if (!q.tpl) return dispText(q.text, active);
    const params = {};
    for (const [k, v] of Object.entries(q.params || {})) {
      params[k] = typeof v === 'string' ? name(v, active) : v;
    }
    return t(q.tpl, params);
  }

  // Apply interface strings to static markup (data-i18n attributes).
  function applyStatic(root) {
    const r = root || document;
    r.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    r.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    r.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    r.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
    if (!root) {
      document.documentElement.lang = getUi() === 'no' ? 'nb' : 'en';
      document.title = t('doc.title');
    }
  }

  // Render the interface-language pills into a container.
  function renderUiChoice(container) {
    if (!container) return;
    container.innerHTML = '';
    const current = getUi();
    LANGS.forEach(({ code, label, flag }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (code === current ? ' active' : '');
      btn.textContent = flag + ' ' + label;
      btn.addEventListener('click', () => {
        setUi(code);
        container.querySelectorAll('.pill-btn').forEach((b, i) =>
          b.classList.toggle('active', LANGS[i].code === code));
      });
      container.appendChild(btn);
    });
  }

  // ── Name languages ────────────────────────────────────────

  function getGlobal() {
    try {
      const raw = localStorage.getItem(GLOBAL_KEY);
      if (raw) {
        const n = normActive(JSON.parse(raw));
        if (n.length) return n;
      }
    } catch (_) { /* ignore */ }
    // No explicit choice yet: follow the interface language.
    return [getUi()];
  }

  function setGlobal(active) {
    const n = normActive(active);
    try { localStorage.setItem(GLOBAL_KEY, JSON.stringify(n)); } catch (_) { /* ignore */ }
  }

  // Render a checkbox group into a container. `active` is the current array,
  // `onChange(next)` is called with the new normalized array on every change.
  // At least one language is always kept selected.
  function renderChecks(container, active, onChange) {
    if (!container) return;
    container.innerHTML = '';
    let current = normActive(active);
    LANGS.forEach(({ code, label, flag }) => {
      const wrap = document.createElement('label');
      wrap.className = 'lang-check';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = current.includes(code);
      cb.addEventListener('change', () => {
        let next = current.slice();
        if (cb.checked) {
          if (!next.includes(code)) next.push(code);
        } else {
          next = next.filter(c => c !== code);
        }
        if (!next.length) { cb.checked = true; return; } // keep at least one
        current = normActive(next);
        // keep every checkbox in this group in sync
        Array.from(container.querySelectorAll('input[type=checkbox]')).forEach((el, i) => {
          el.checked = current.includes(LANGS[i].code);
        });
        onChange(current);
      });
      const span = document.createElement('span');
      span.textContent = ' ' + flag + ' ' + label;
      wrap.appendChild(cb);
      wrap.appendChild(span);
      container.appendChild(wrap);
    });
  }

  return {
    load, name, dispText, toNo, aliases, getGlobal, setGlobal, renderChecks, normActive, LANGS,
    getUi, setUi, onUiChange, t, term, question, applyStatic, renderUiChoice,
  };
})();
