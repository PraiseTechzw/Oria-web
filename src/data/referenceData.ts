export interface StrongsEntry {
  strongsNumber: string;
  language: 'HEBREW' | 'GREEK';
  originalScript: string;
  transliteration: string;
  pronunciation: string;
  partOfSpeech: string;
  gloss: string;
  definition: string;
  theologicalNote: string;
  citations: { label: string; usfmCode: string; chapter: number; verse: number }[];
}

export const STRONGS_ENTRIES: StrongsEntry[] = [
  {
    strongsNumber: 'H430',
    language: 'HEBREW',
    originalScript: 'אֱלֹהִים',
    transliteration: 'Elohim',
    pronunciation: "el-o-heem'",
    partOfSpeech: 'Noun (masculine plural)',
    gloss: 'God, Supreme Creator',
    definition: 'Plural of majesty used for the one true God of Israel, emphasizing supreme power, transcendence, and creative authority.',
    theologicalNote: 'In Genesis 1:1, Elohim is paired with a singular verb (bara, created), reflecting singular unity and fullness of majesty.',
    citations: [
      { label: 'Genesis 1:1', usfmCode: 'GEN', chapter: 1, verse: 1 },
      { label: 'Psalm 46:1', usfmCode: 'PSA', chapter: 46, verse: 1 },
    ],
  },
  {
    strongsNumber: 'H3068',
    language: 'HEBREW',
    originalScript: 'יהוה',
    transliteration: 'YHWH (Yahweh)',
    pronunciation: "yeh-ho-vaw'",
    partOfSpeech: 'Proper Noun (Tetragrammaton)',
    gloss: 'The LORD, the Self-Existent One',
    definition: "The covenant name of God revealed to Moses at the burning bush, connected with the verb 'to be' (I AM WHO I AM).",
    theologicalNote: "Expresses God's faithful, eternal presence with His covenant people across generations.",
    citations: [
      { label: 'Exodus 3:14', usfmCode: 'EXO', chapter: 3, verse: 14 },
      { label: 'Psalm 23:1', usfmCode: 'PSA', chapter: 23, verse: 1 },
    ],
  },
  {
    strongsNumber: 'H2617',
    language: 'HEBREW',
    originalScript: 'חֶסֶד',
    transliteration: 'chesed',
    pronunciation: "kheh'-sed",
    partOfSpeech: 'Noun (masculine)',
    gloss: 'Steadfast love, covenant mercy',
    definition: "Loyal, enduring lovingkindness rooted in covenant commitment. Translations use 'mercy,' 'steadfast love,' or 'unfailing kindness.'",
    theologicalNote: "Describes God's faithful devotion that persists even when people stumble.",
    citations: [
      { label: 'Lamentations 3:22', usfmCode: 'LAM', chapter: 3, verse: 22 },
      { label: 'Psalm 136:1', usfmCode: 'PSA', chapter: 136, verse: 1 },
      { label: 'Micah 6:8', usfmCode: 'MIC', chapter: 6, verse: 8 },
    ],
  },
  {
    strongsNumber: 'H7965',
    language: 'HEBREW',
    originalScript: 'שָׁלוֹם',
    transliteration: 'shalom',
    pronunciation: "shaw-lome'",
    partOfSpeech: 'Noun (masculine)',
    gloss: 'Peace, wholeness, flourishing',
    definition: 'Far deeper than the absence of conflict; signifies completeness, harmony with God, well-being, justice, and restoration of right order.',
    theologicalNote: 'Used both as a greeting and as a prophetic promise of Messianic wholeness.',
    citations: [
      { label: 'Numbers 6:26', usfmCode: 'NUM', chapter: 6, verse: 26 },
      { label: 'Isaiah 26:3', usfmCode: 'ISA', chapter: 26, verse: 3 },
    ],
  },
  {
    strongsNumber: 'H530',
    language: 'HEBREW',
    originalScript: 'אֱמוּנָה',
    transliteration: 'emunah',
    pronunciation: "em-oo-naw'",
    partOfSpeech: 'Noun (feminine)',
    gloss: 'Faithfulness, steadiness, firm trust',
    definition: "Rooted in the verb aman (to be firm/supported). Describes steadfast reliability in God and enduring trust in God's people.",
    theologicalNote: 'In Habakkuk 2:4, the righteous live by their steady faithfulness/trust in God.',
    citations: [
      { label: 'Habakkuk 2:4', usfmCode: 'HAB', chapter: 2, verse: 4 },
      { label: 'Lamentations 3:23', usfmCode: 'LAM', chapter: 3, verse: 23 },
    ],
  },
  {
    strongsNumber: 'H7307',
    language: 'HEBREW',
    originalScript: 'רוּחַ',
    transliteration: 'ruach',
    pronunciation: "roo'-akh",
    partOfSpeech: 'Noun (feminine/masculine)',
    gloss: 'Spirit, breath, wind',
    definition: "Denotes life-giving breath, moving wind, and the empowering presence of God's Spirit in creation and prophecy.",
    theologicalNote: "Hovers over the waters in Genesis 1:2 and breathes new life into dry bones in Ezekiel 37.",
    citations: [
      { label: 'Genesis 1:2', usfmCode: 'GEN', chapter: 1, verse: 2 },
      { label: 'Ezekiel 37:5', usfmCode: 'EZK', chapter: 37, verse: 5 },
    ],
  },
  {
    strongsNumber: 'G26',
    language: 'GREEK',
    originalScript: 'ἀγάπη',
    transliteration: 'agape',
    pronunciation: "ag-ah'-pay",
    partOfSpeech: 'Noun (feminine)',
    gloss: 'Self-giving covenant love',
    definition: "Volitional, steadfast love seeking the true good of the other regardless of merit or reciprocity; God's defining character in 1 John.",
    theologicalNote: 'Distinguished from mere affection; revealed supremely in the cross of Christ.',
    citations: [
      { label: 'John 3:16', usfmCode: 'JHN', chapter: 3, verse: 16 },
      { label: '1 Corinthians 13:4', usfmCode: '1CO', chapter: 13, verse: 4 },
      { label: '1 John 4:8', usfmCode: '1JN', chapter: 4, verse: 8 },
    ],
  },
  {
    strongsNumber: 'G5485',
    language: 'GREEK',
    originalScript: 'χάρις',
    transliteration: 'charis',
    pronunciation: "khar'-ece",
    partOfSpeech: 'Noun (feminine)',
    gloss: 'Grace, unmerited favor, gift',
    definition: "Generous goodwill and unearned favor freely poured out; the empowering kindness of God that rescues and transforms.",
    theologicalNote: "Central to Paul's letters: salvation is by grace through faith, never wages earned.",
    citations: [
      { label: 'Ephesians 2:8', usfmCode: 'EPH', chapter: 2, verse: 8 },
      { label: '2 Corinthians 12:9', usfmCode: '2CO', chapter: 12, verse: 9 },
    ],
  },
  {
    strongsNumber: 'G4102',
    language: 'GREEK',
    originalScript: 'πίστις',
    transliteration: 'pistis',
    pronunciation: "pis'-tis",
    partOfSpeech: 'Noun (feminine)',
    gloss: 'Faith, trust, allegiance',
    definition: 'Personal trust, firm persuasion, and loyal reliance on God and the faithfulness of Christ.',
    theologicalNote: 'Combines intellectual confidence with relational allegiance and obedience.',
    citations: [
      { label: 'Hebrews 11:1', usfmCode: 'HEB', chapter: 11, verse: 1 },
      { label: 'Romans 5:1', usfmCode: 'ROM', chapter: 5, verse: 1 },
    ],
  },
  {
    strongsNumber: 'G3056',
    language: 'GREEK',
    originalScript: 'λόγος',
    transliteration: 'logos',
    pronunciation: "log'-os",
    partOfSpeech: 'Noun (masculine)',
    gloss: 'Word, reasoned speech, divine expression',
    definition: "Used in John's Gospel for the eternal Son through whom God creates, speaks, and reveals Himself personally in flesh.",
    theologicalNote: "Bridges Hebrew 'dabar' (creative word) with Greek ideas of ultimate meaning and order.",
    citations: [
      { label: 'John 1:1', usfmCode: 'JHN', chapter: 1, verse: 1 },
      { label: 'John 1:14', usfmCode: 'JHN', chapter: 1, verse: 14 },
    ],
  },
  {
    strongsNumber: 'G1515',
    language: 'GREEK',
    originalScript: 'εἰρήνη',
    transliteration: 'eirene',
    pronunciation: "i-ray'-nay",
    partOfSpeech: 'Noun (feminine)',
    gloss: 'Peace, reconciliation, quiet assurance',
    definition: "Carries the fullness of Hebrew 'shalom' into the NT—reconciliation with God through Christ and steady inner calm.",
    theologicalNote: 'One of the core fruits of the Spirit and the parting promise of Jesus.',
    citations: [
      { label: 'John 14:27', usfmCode: 'JHN', chapter: 14, verse: 27 },
      { label: 'Philippians 4:7', usfmCode: 'PHP', chapter: 4, verse: 7 },
    ],
  },
  {
    strongsNumber: 'G3341',
    language: 'GREEK',
    originalScript: 'μετάνοια',
    transliteration: 'metanoia',
    pronunciation: "met-ah'-noy-ah",
    partOfSpeech: 'Noun (feminine)',
    gloss: 'Repentance, change of mind and direction',
    definition: 'A thorough reorientation of mind, heart, and life turning away from sin toward the mercy and reign of God.',
    theologicalNote: 'Not merely regret, but a joyful turn back home into God’s kingdom.',
    citations: [
      { label: 'Mark 1:15', usfmCode: 'MRK', chapter: 1, verse: 15 },
      { label: 'Acts 3:19', usfmCode: 'ACT', chapter: 3, verse: 19 },
    ],
  },
];

export interface BiblicalPlace {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  modernName: string;
  period: string;
  summary: string;
  citations: { label: string; usfmCode: string; chapter: number; verse: number }[];
}

export const BIBLICAL_PLACES: BiblicalPlace[] = [
  { id: 'jerusalem', name: 'Jerusalem', region: 'Judea', lat: 31.7767, lon: 35.2345, modernName: 'Jerusalem', period: 'All Eras', summary: "Ancient Jebusite stronghold captured by David, site of Solomon's and Herod's Temples, Jesus' crucifixion and resurrection, and Pentecost.", citations: [{ label: '2 Sam 5:6', usfmCode: '2SA', chapter: 5, verse: 6 }, { label: 'Acts 2:1', usfmCode: 'ACT', chapter: 2, verse: 1 }] },
  { id: 'bethlehem', name: 'Bethlehem', region: 'Judea', lat: 31.7054, lon: 35.2024, modernName: 'Bethlehem', period: 'Patriarchs to Gospels', summary: "Birthplace of King David and Jesus of Nazareth; setting of Ruth and Boaz's story.", citations: [{ label: 'Mic 5:2', usfmCode: 'MIC', chapter: 5, verse: 2 }, { label: 'Luke 2:4', usfmCode: 'LUK', chapter: 2, verse: 4 }] },
  { id: 'nazareth', name: 'Nazareth', region: 'Galilee', lat: 32.7019, lon: 35.3035, modernName: 'Nazareth, Israel', period: 'Gospels', summary: 'Small village in Lower Galilee where Jesus grew up and proclaimed Isaiah 61 in the synagogue.', citations: [{ label: 'Luke 4:16', usfmCode: 'LUK', chapter: 4, verse: 16 }] },
  { id: 'capernaum', name: 'Capernaum', region: 'Galilee', lat: 32.8803, lon: 35.5753, modernName: 'Sea of Galilee shore', period: 'Gospels', summary: "Fishing town on the northern shore of the Sea of Galilee serving as Jesus' primary ministry base.", citations: [{ label: 'Matt 4:13', usfmCode: 'MAT', chapter: 4, verse: 13 }] },
  { id: 'samaria', name: 'Samaria / Sychar', region: 'Samaria', lat: 32.2141, lon: 35.2817, modernName: 'Sebastia / Nablus', period: 'Monarchy to Early Church', summary: "Former capital of the Northern Kingdom and hill region where Jesus met the Samaritan woman at Jacob's well.", citations: [{ label: 'John 4:5', usfmCode: 'JHN', chapter: 4, verse: 5 }] },
  { id: 'egypt', name: 'Goshen (Egypt)', region: 'Egypt', lat: 30.8025, lon: 31.8364, modernName: 'Eastern Nile Delta', period: 'Patriarchs & Exodus', summary: "Fertile delta region where Jacob's family settled under Joseph and from which Israel departed in the Exodus.", citations: [{ label: 'Exod 12:37', usfmCode: 'EXO', chapter: 12, verse: 37 }] },
  { id: 'sinai', name: 'Mount Sinai', region: 'Sinai', lat: 28.5394, lon: 33.975, modernName: 'Traditionally Jebel Musa', period: 'Exodus & Wilderness', summary: 'Sacred mountain where Moses encountered the burning bush and Israel received the Ten Commandments.', citations: [{ label: 'Exod 19:20', usfmCode: 'EXO', chapter: 19, verse: 20 }] },
  { id: 'babylon', name: 'Babylon', region: 'Mesopotamia', lat: 32.5364, lon: 44.4208, modernName: 'Hillah, Iraq', period: 'Exile', summary: 'Capital of the Neo-Babylonian Empire where Judeans lived in exile following 586 BCE.', citations: [{ label: 'Ps 137:1', usfmCode: 'PSA', chapter: 137, verse: 1 }, { label: 'Dan 1:1', usfmCode: 'DAN', chapter: 1, verse: 1 }] },
  { id: 'ur', name: 'Ur', region: 'Mesopotamia', lat: 30.9627, lon: 46.1031, modernName: 'Tell el-Muqayyar, Iraq', period: 'Patriarchs', summary: 'Ancient Mesopotamian city identified traditionally as the ancestral homeland of Abraham and Sarah.', citations: [{ label: 'Gen 11:31', usfmCode: 'GEN', chapter: 11, verse: 31 }] },
  { id: 'haran', name: 'Haran', region: 'Mesopotamia', lat: 36.8639, lon: 39.0315, modernName: 'Harran, Turkey', period: 'Patriarchs', summary: 'Northern trade crossroads where Terah died and Abraham departed for Canaan.', citations: [{ label: 'Gen 12:4', usfmCode: 'GEN', chapter: 12, verse: 4 }] },
  { id: 'antioch', name: 'Antioch', region: 'Syria', lat: 36.2021, lon: 36.1606, modernName: 'Antakya, Turkey', period: 'Early Church', summary: "Cosmopolitan sending church where disciples were first called Christians and Paul's missions launched.", citations: [{ label: 'Acts 11:26', usfmCode: 'ACT', chapter: 11, verse: 26 }] },
  { id: 'damascus', name: 'Damascus', region: 'Syria', lat: 33.5138, lon: 36.2765, modernName: 'Damascus, Syria', period: 'Patriarchs to Early Church', summary: "One of the oldest continuously inhabited cities; site of Paul's encounter with the risen Christ.", citations: [{ label: 'Acts 9:3', usfmCode: 'ACT', chapter: 9, verse: 3 }] },
  { id: 'ephesus', name: 'Ephesus', region: 'Asia Minor', lat: 37.9411, lon: 27.342, modernName: 'Selçuk, Turkey', period: 'Apostolic', summary: 'Leading port of Roman Asia where Paul taught for nearly three years; addressed in Revelation 2.', citations: [{ label: 'Acts 19:8', usfmCode: 'ACT', chapter: 19, verse: 8 }, { label: 'Rev 2:1', usfmCode: 'REV', chapter: 2, verse: 1 }] },
  { id: 'corinth', name: 'Corinth', region: 'Greece', lat: 37.9061, lon: 22.8802, modernName: 'Ancient Corinth, Greece', period: 'Apostolic', summary: 'Wealthy Roman port colony where Paul worked with Priscilla and Aquila for 18 months.', citations: [{ label: 'Acts 18:1', usfmCode: 'ACT', chapter: 18, verse: 1 }] },
  { id: 'rome', name: 'Rome', region: 'Italy', lat: 41.9028, lon: 12.4964, modernName: 'Rome, Italy', period: 'Apostolic', summary: "Capital of the Roman Empire where Paul arrived to proclaim Christ's kingdom without hindrance.", citations: [{ label: 'Acts 28:30', usfmCode: 'ACT', chapter: 28, verse: 30 }] },
];

export const BIBLICAL_JOURNEYS = [
  { id: 'abraham', name: "Abraham's Call", stops: ['ur', 'haran', 'samaria', 'jerusalem'], color: '#9c7638', era: 'c. 2000–1800 BCE (trad.)', desc: 'Leaving Ur and Haran toward the land God promised to show him.' },
  { id: 'exodus', name: 'Exodus Route', stops: ['egypt', 'sinai', 'jerusalem'], color: '#566b5e', era: 'c. 1446 or 1260 BCE (debated)', desc: 'Deliverance from Egypt through the Sinai covenant wilderness.' },
  { id: 'paul', name: "Paul's Mission to Rome", stops: ['antioch', 'ephesus', 'corinth', 'rome'], color: '#3e5663', era: 'c. 48–62 CE', desc: 'Early missionary voyages spreading the Gospel across the Mediterranean.' },
];

export const CANON_DIVISIONS = [
  { testament: 'OT', name: 'Pentateuch (Torah)', count: 5, range: 'Genesis – Deuteronomy', summary: 'Creation, patriarchs, Exodus deliverance, and Sinai covenant law.' },
  { testament: 'OT', name: 'Historical Books', count: 12, range: 'Joshua – Esther', summary: 'Promised land, judges, kingdom, exile, and post-exilic return.' },
  { testament: 'OT', name: 'Wisdom & Poetry', count: 5, range: 'Job – Song of Solomon', summary: 'Prayerbook of Psalms, lament, proverbs, meaning, and love poetry.' },
  { testament: 'OT', name: 'Major Prophets', count: 5, range: 'Isaiah – Daniel', summary: 'Covenant faithfulness, exile warning, comfort, and kingdom hope.' },
  { testament: 'OT', name: 'Minor Prophets', count: 12, range: 'Hosea – Malachi', summary: 'Twelve prophetic voices calling for mercy, justice, and renewal.' },
  { testament: 'NT', name: 'Gospels', count: 4, range: 'Matthew – John', summary: 'Four portraits of Jesus’ life, teachings, cross, and resurrection.' },
  { testament: 'NT', name: 'Church History', count: 1, range: 'Acts', summary: 'The Spirit empowering the early Church from Jerusalem to Rome.' },
  { testament: 'NT', name: 'Pauline Epistles', count: 13, range: 'Romans – Philemon', summary: 'Pastoral and theological letters forming churches across the empire.' },
  { testament: 'NT', name: 'General Epistles', count: 8, range: 'Hebrews – Jude', summary: 'Encouragement toward endurance, living faith, truth, and love.' },
  { testament: 'NT', name: 'Apocalyptic Prophecy', count: 1, range: 'Revelation', summary: 'Vision of the victorious Lamb and God’s renewed creation.' },
];

export const COVENANT_NODES = [
  { order: 1, title: 'Noahic Covenant', figure: 'Noah', sign: 'Rainbow', promise: 'Preservation of creation and seasons for all living creatures.', ref: 'Gen 9:12', usfmCode: 'GEN', chapter: 9, verse: 12 },
  { order: 2, title: 'Abrahamic Covenant', figure: 'Abraham', sign: 'Circumcision', promise: 'Offspring, land, and blessing flowing to all nations.', ref: 'Gen 12:2', usfmCode: 'GEN', chapter: 12, verse: 2 },
  { order: 3, title: 'Mosaic (Sinai) Covenant', figure: 'Moses', sign: 'Sabbath', promise: 'A kingdom of priests living faithfully under Torah.', ref: 'Exod 19:5', usfmCode: 'EXO', chapter: 19, verse: 5 },
  { order: 4, title: 'Davidic Covenant', figure: 'David', sign: 'Anointed King', promise: 'An enduring royal house and throne established forever.', ref: '2 Sam 7:16', usfmCode: '2SA', chapter: 7, verse: 16 },
  { order: 5, title: 'New Covenant', figure: 'Jesus Christ', sign: 'Bread & Cup', promise: 'Forgiveness of sins and God’s law written on the heart.', ref: 'Jer 31:31', usfmCode: 'JER', chapter: 31, verse: 31 },
];

export const CROSS_REF_ARCS = [
  { from: 'GEN', to: 'JHN', fromLabel: 'Gen 1:1', toLabel: 'John 1:1', theme: 'New Creation', note: '“In the beginning” opens both Genesis and John’s Gospel portrait of the Word.' },
  { from: 'PSA', to: 'JHN', fromLabel: 'Ps 23:1', toLabel: 'John 10:11', theme: 'Good Shepherd', note: 'David’s shepherd song finds personal voice in Jesus.' },
  { from: 'ISA', to: '1PE', fromLabel: 'Isa 53:5', toLabel: '1 Pet 2:24', theme: 'Suffering Servant', note: 'Healing through the Servant’s wounds is echoed in Peter’s letter.' },
  { from: 'JER', to: 'HEB', fromLabel: 'Jer 31:31', toLabel: 'Heb 8:8', theme: 'New Covenant', note: 'Promise of a heart-level covenant quoted directly in Hebrews.' },
  { from: 'GEN', to: 'REV', fromLabel: 'Gen 2:9', toLabel: 'Rev 22:2', theme: 'Tree of Life', note: 'Eden’s lost tree returns in the healed city of God.' },
];

export const TABERNACLE_STATIONS = [
  { zone: 'Outer Court', name: 'Bronze Altar', x: 20, y: 50, symbolism: 'Sacrifice and atonement opening the way to approach God.', ref: 'Exod 27:1', usfmCode: 'EXO', chapter: 27, verse: 1 },
  { zone: 'Outer Court', name: 'Bronze Basin (Laver)', x: 38, y: 50, symbolism: 'Ritual washing reminding priests of cleansing and humility.', ref: 'Exod 30:18', usfmCode: 'EXO', chapter: 30, verse: 18 },
  { zone: 'Holy Place', name: 'Golden Lampstand', x: 58, y: 30, symbolism: 'Seven-branched light illuminating God’s dwelling and guiding Israel.', ref: 'Exod 25:31', usfmCode: 'EXO', chapter: 25, verse: 31 },
  { zone: 'Holy Place', name: 'Table of Bread', x: 58, y: 70, symbolism: 'Twelve loaves symbolizing God’s faithful provision for every tribe.', ref: 'Exod 25:30', usfmCode: 'EXO', chapter: 25, verse: 30 },
  { zone: 'Holy Place', name: 'Altar of Incense', x: 70, y: 50, symbolism: 'Ascending fragrance representing the prayers of the people.', ref: 'Exod 30:1', usfmCode: 'EXO', chapter: 30, verse: 1 },
  { zone: 'Most Holy Place', name: 'Ark of the Covenant', x: 86, y: 50, symbolism: 'Mercy seat symbolizing God’s enthroned presence and reconciliation.', ref: 'Exod 25:22', usfmCode: 'EXO', chapter: 25, verse: 22 },
];

export const AI_CURATED_LISTS = {
  studyTopics: ['Faith', 'Love', 'Forgiveness', 'Prayer', 'Salvation', 'Grace', 'Holiness', 'Wisdom', 'Leadership', 'Relationships'],
  prayerTopics: ['Gratitude & Praise', 'Guidance & Wisdom', 'Forgiveness & Peace', 'Strength in Trials', 'Family & Relationships', 'Healing & Comfort', 'Church & Leaders', 'Hope & Courage'],
  notableCharacters: ['Abraham', 'Ruth', 'David', 'Esther', 'Daniel', 'Mary', 'Peter', 'Paul', 'John', 'Barnabas'],
  starterPromptsEn: [
    'What does Psalm 23 teach about rest?',
    'Why did Jesus speak in parables?',
    'What was happening historically in Daniel?',
    'How can I practice forgiveness daily?',
    'Explain John 1:1–5 in simple English.',
  ],
  starterPromptsSn: [
    'Pisarema 23 rinotidzidzisei nezvekuzorora?',
    'Nei Jesu akataura nemifananidzo?',
    'Ndingashandisa sei rugwaro urwu muupenyu hwangu?',
    'Bhaibheri rinoti chii nezvekuregererana?',
    'Tsanangura Johani 3:16 muchiShona chakapfava.',
  ],
  lessonTypes: [
    { id: 'YOUTH', label: 'Youth Bible Study', audience: 'Ages 13–18' },
    { id: 'CHILDREN', label: "Children's Lesson", audience: 'Ages 6–12' },
    { id: 'SMALL_GROUP', label: 'Small-Group Lesson', audience: 'Adults & Mixed Ages' },
    { id: 'SUNDAY_SCHOOL', label: 'Sunday School Lesson', audience: 'Ages 8–11' },
    { id: 'CHURCH_DISCUSSION', label: 'Church Discussion Guide', audience: 'Congregational Groups' },
    { id: 'PERSONAL_DEVOTIONAL', label: 'Personal Devotional', audience: 'Individual Reflection' },
  ],
};
