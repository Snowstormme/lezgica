export interface ParadigmRow {
  labelRu: string;
  hintRu: string;
  formLez: string;
}

export interface WordParadigmTable {
  kind: 'declension' | 'conjugation';
  titleRu: string;
  verifiedStem: boolean;
  rows: ParadigmRow[];
}

const PRONOUN_TABLES: Record<string, ParadigmRow[]> = {
  зун: [
    { labelRu: 'Абсолютив', hintRu: 'кто? (я)', formLez: 'зун' },
    { labelRu: 'Эргатив', hintRu: 'активный субъект', formLez: 'за' },
    { labelRu: 'Родительный', hintRu: 'чей? (мой)', formLez: 'зи' },
    { labelRu: 'Дательный', hintRu: 'кому? (мне)', formLez: 'заз' },
    { labelRu: 'Постэссив', hintRu: 'у кого? (у меня)', formLez: 'захъ' },
    { labelRu: 'Суперэссив', hintRu: 'на ком?', formLez: 'зал' },
  ],
  вун: [
    { labelRu: 'Абсолютив', hintRu: 'кто? (ты)', formLez: 'вун' },
    { labelRu: 'Эргатив', hintRu: 'активный субъект', formLez: 'на' },
    { labelRu: 'Родительный', hintRu: 'чей? (твой)', formLez: 'ви' },
    { labelRu: 'Дательный', hintRu: 'кому? (тебе)', formLez: 'ваз' },
    { labelRu: 'Постэссив', hintRu: 'у кого? (у тебя)', formLez: 'вахъ' },
    { labelRu: 'Суперэссив', hintRu: 'на ком?', formLez: 'вал' },
  ],
  ам: [
    { labelRu: 'Абсолютив', hintRu: 'кто? что? (он/она)', formLez: 'ам' },
    { labelRu: 'Эргатив', hintRu: 'активный субъект', formLez: 'ада' },
    { labelRu: 'Родительный', hintRu: 'чей? (его/её)', formLez: 'адан' },
    { labelRu: 'Дательный', hintRu: 'кому? (ему/ей)', formLez: 'адаз' },
    { labelRu: 'Постэссив', hintRu: 'у кого? (у него/неё)', formLez: 'адахъ' },
    { labelRu: 'Суперэссив', hintRu: 'на ком?', formLez: 'адал' },
  ],
  чун: [
    { labelRu: 'Абсолютив', hintRu: 'кто? (мы)', formLez: 'чун' },
    { labelRu: 'Эргатив', hintRu: 'активный субъект', formLez: 'чна' },
    { labelRu: 'Родительный', hintRu: 'чей? (наш)', formLez: 'чи' },
    { labelRu: 'Дательный', hintRu: 'кому? (нам)', formLez: 'чаз' },
    { labelRu: 'Постэссив', hintRu: 'у кого? (у нас)', formLez: 'чахъ' },
    { labelRu: 'Суперэссив', hintRu: 'на ком?', formLez: 'чал' },
  ],
  куьн: [
    { labelRu: 'Абсолютив', hintRu: 'кто? (вы)', formLez: 'куьн' },
    { labelRu: 'Эргатив', hintRu: 'активный субъект', formLez: 'куьне' },
    { labelRu: 'Родительный', hintRu: 'чей? (ваш)', formLez: 'куь' },
    { labelRu: 'Дательный', hintRu: 'кому? (вам)', formLez: 'квез' },
    { labelRu: 'Постэссив', hintRu: 'у кого? (у вас)', formLez: 'квехъ' },
    { labelRu: 'Суперэссив', hintRu: 'на ком?', formLez: 'квел' },
  ],
  абур: [
    { labelRu: 'Абсолютив', hintRu: 'кто? (они)', formLez: 'абур' },
    { labelRu: 'Эргатив', hintRu: 'активный субъект', formLez: 'абуру' },
    { labelRu: 'Родительный', hintRu: 'чей? (их)', formLez: 'абурун' },
    { labelRu: 'Дательный', hintRu: 'кому? (им)', formLez: 'абуруз' },
    { labelRu: 'Постэссив', hintRu: 'у кого? (у них)', formLez: 'абурухъ' },
    { labelRu: 'Суперэссив', hintRu: 'на ком?', formLez: 'абурал' },
  ],
};

// Attested oblique ergative stems & locative/plural overrides for core Lezgi nouns
const ATTESTED_NOUN_STEMS: Record<
  string,
  { erg: string; iness?: string; pl: string }
> = {
  кӀвал: { erg: 'кӀвали', iness: 'кӀвале', pl: 'кӀвалер' },
  хуьр: { erg: 'хуьруь', iness: 'хуьре', pl: 'хуьрер' },
  шегьер: { erg: 'шегьерди', iness: 'шегьерда', pl: 'шегьерар' },
  дагъ: { erg: 'дагъди', iness: 'дагъда', pl: 'дагълар' },
  вацӀ: { erg: 'вацӀу', iness: 'вацӀа', pl: 'вацӀар' },
  там: { erg: 'таму', iness: 'тама', pl: 'тамар' },
  яд: { erg: 'яце', iness: 'яда', pl: 'ятар' },
  фу: { erg: 'фа', iness: 'фа', pl: 'фуяр' },
  рикӀ: { erg: 'рикӀи', iness: 'рикӀе', pl: 'рикӀер' },
  кьил: { erg: 'кьили', iness: 'кьиле', pl: 'кьилер' },
  вил: { erg: 'вили', iness: 'виле', pl: 'вилер' },
  гъил: { erg: 'гъили', iness: 'гъиле', pl: 'гъилер' },
  кӀвач: { erg: 'кӀвачи', iness: 'кӀваче', pl: 'кӀвачер' },
  яб: { erg: 'япа', iness: 'япа', pl: 'япар' },
  мез: { erg: 'меци', iness: 'меце', pl: 'мецер' },
  сив: { erg: 'сиви', iness: 'сиве', pl: 'сивер' },
  пел: { erg: 'пеле', iness: 'пеле', pl: 'пелер' },
  хъвехъ: { erg: 'хъуькъве', iness: 'хъуькъве', pl: 'хъуькъвер' },
  пӀуз: { erg: 'пӀуза', iness: 'пӀуза', pl: 'пӀузарар' },
  хев: { erg: 'хиве', iness: 'хиве', pl: 'хивер' },
  къуьн: { erg: 'къуьнуь', iness: 'къуьне', pl: 'къуьнер' },
  кьуьнт: { erg: 'кьуьнте', iness: 'кьуьнте', pl: 'кьуьнтер' },
  кап: { erg: 'капа', iness: 'капа', pl: 'капар' },
  тӀуб: { erg: 'тупӀу', iness: 'тупӀа', pl: 'тупӀар' },
  кек: { erg: 'кике', iness: 'кике', pl: 'кикер' },
  мет: { erg: 'метӀе', iness: 'метӀе', pl: 'метӀер' },
  туьд: { erg: 'туьтуь', iness: 'туьтуьна', pl: 'туьтер' },
  хур: { erg: 'хуру', iness: 'хура', pl: 'хурар' },
  руфун: { erg: 'руфуни', iness: 'руфуна', pl: 'руфунар' },
  кӀараб: { erg: 'кӀарабди', iness: 'кӀарабда', pl: 'кӀарабар' },
  дуст: { erg: 'дустуни', iness: 'дустуна', pl: 'дустар' },
  буба: { erg: 'бубади', iness: 'бубада', pl: 'бубаяр' },
  диде: { erg: 'дидеди', iness: 'дидеда', pl: 'дидеяр' },
  руш: { erg: 'руша', iness: 'руша', pl: 'рушар' },
  гада: { erg: 'гадади', iness: 'гадада', pl: 'гадаяр' },
  стха: { erg: 'стхади', iness: 'стхада', pl: 'стхаяр' },
  вах: { erg: 'ваха', iness: 'ваха', pl: 'вахар' },
  баде: { erg: 'бадеди', iness: 'бадеда', pl: 'бадеяр' },
  балкӀан: { erg: 'балкӀанди', iness: 'балкӀанда', pl: 'балкӀанар' },
  кицӀ: { erg: 'кицӀи', iness: 'кицӀе', pl: 'кицӀер' },
  кац: { erg: 'каци', iness: 'каце', pl: 'кацер' },
  лекь: { erg: 'лекьре', iness: 'лекьре', pl: 'лекьер' },
  сев: { erg: 'севре', iness: 'севре', pl: 'север' },
  жанавур: { erg: 'жанавурди', iness: 'жанавурда', pl: 'жанавурар' },
  хеб: { erg: 'хпе', iness: 'хпе', pl: 'хпер' },
  кал: { erg: 'кале', iness: 'кале', pl: 'калер' },
  рехъ: { erg: 'рекьи', iness: 'рекье', pl: 'рекьер' },
  варз: { erg: 'вацра', iness: 'вацра', pl: 'варцар' },
  йис: { erg: 'йиса', iness: 'йисуз', pl: 'йисар' },
  югъ: { erg: 'юкъу', iness: 'юкъуз', pl: 'йикъар' },
  йиф: { erg: 'йифе', iness: 'йифиз', pl: 'йифер' },
};

const ATTESTED_VERBS: Record<
  string,
  { pres: string; past: string; fut: string; impNeg: string }
> = {
  фин: { pres: 'физва', past: 'фена', fut: 'фида', impNeg: 'фимир' },
  атун: { pres: 'къвезва', past: 'атана', fut: 'къведа', impNeg: 'къвемир' },
  авун: { pres: 'ийизва', past: 'авуна', fut: 'ийида', impNeg: 'ийимир' },
  хьун: { pres: 'жезва', past: 'хьана', fut: 'жеда', impNeg: 'жемир' },
  акун: { pres: 'аквазва', past: 'акуна', fut: 'аквада', impNeg: 'килигмир' },
  лугьун: { pres: 'лугьузва', past: 'лагьана', fut: 'лугьуда', impNeg: 'лугьумир' },
  тӀуьн: { pres: 'незва', past: 'тӀуьна', fut: 'неда', impNeg: 'немир' },
  хъун: { pres: 'хъвазва', past: 'хъвана', fut: 'хъвада', impNeg: 'хъвамир' },
  гун: { pres: 'гузва', past: 'гана', fut: 'гуда', impNeg: 'гумир' },
  къачун: { pres: 'къачузва', past: 'къачуна', fut: 'къачуда', impNeg: 'къачумир' },
  ксун: { pres: 'ксузва', past: 'ксана', fut: 'ксуда', impNeg: 'ксумир' },
  кхьин: { pres: 'кхьизва', past: 'кхьена', fut: 'кхьида', impNeg: 'кхьимир' },
  кӀелун: { pres: 'кӀелзава', past: 'кӀелна', fut: 'кӀелда', impNeg: 'кӀелмир' },
  рахун: { pres: 'рахазва', past: 'рахана', fut: 'рахада', impNeg: 'рахамир' },
  ацукьун: { pres: 'ацукьзава', past: 'ацукьна', fut: 'ацукьда', impNeg: 'ацукьмир' },
  килигун: { pres: 'килигзава', past: 'килигна', fut: 'килигда', impNeg: 'килигмир' },
  илифун: { pres: 'илифзава', past: 'илифна', fut: 'илифда', impNeg: 'илифмир' },
  катун: { pres: 'катзава', past: 'катна', fut: 'катда', impNeg: 'катмир' },
};

function extractPluralFromNotes(grammarNotesRu?: string | null): string | null {
  if (!grammarNotesRu) return null;
  const m = grammarNotesRu.match(/Мн\.\s*ч\.:\s*([а-яёӀ-]+)/i);
  return m ? m[1]!.trim() : null;
}

function inferRegularPlural(lemma: string): string {
  if (/[аеёиоуыэюяь]$/i.test(lemma)) {
    return `${lemma.replace(/ь$/i, '')}яр`;
  }
  const vowels = lemma.match(/[аеёиоуыэюя]|уь/gi) ?? [];
  const lastVowel = (vowels[vowels.length - 1] ?? 'а').toLowerCase();
  const isFront = ['е', 'и', 'э', 'уь', 'ё', 'ю'].includes(lastVowel);
  return `${lemma}${isFront ? 'ер' : 'ар'}`;
}

export function generateWordParadigm(
  lemmaLez: string,
  partOfSpeech?: string | null,
  grammarNotesRu?: string | null
): WordParadigmTable | null {
  const clean = lemmaLez.trim().toLowerCase().replace(/ӏ/g, 'Ӏ');
  if (!clean || !partOfSpeech) return null;

  // 1. Personal pronouns
  if (partOfSpeech === 'pronoun' && PRONOUN_TABLES[clean]) {
    return {
      kind: 'declension',
      titleRu: 'Склонение местоимения',
      verifiedStem: true,
      rows: PRONOUN_TABLES[clean]!,
    };
  }

  // 2. Single-word nouns, body parts, animals
  if (
    (partOfSpeech === 'noun' ||
      partOfSpeech === 'body' ||
      partOfSpeech === 'animal') &&
    !clean.includes(' ')
  ) {
    const attested = ATTESTED_NOUN_STEMS[clean];
    const notePlural = extractPluralFromNotes(grammarNotesRu);
    const erg = attested ? attested.erg : `${clean}ди`;
    const iness = attested?.iness
      ? attested.iness
      : erg.endsWith('ди')
        ? `${erg.slice(0, -2)}да`
        : `${erg}а`;
    const gen = `${erg}н`;
    const dat = `${erg}з`;
    const pl = attested?.pl ?? notePlural ?? inferRegularPlural(clean);

    return {
      kind: 'declension',
      titleRu: 'Склонение по основным падежам',
      verifiedStem: Boolean(attested || notePlural),
      rows: [
        { labelRu: 'Абсолютив', hintRu: 'кто? что?', formLez: clean },
        { labelRu: 'Эргатив', hintRu: 'кем? (субъект)', formLez: erg },
        { labelRu: 'Родительный', hintRu: 'чей? кого?', formLez: gen },
        { labelRu: 'Дательный', hintRu: 'кому? куда?', formLez: dat },
        { labelRu: 'Локатив (где?)', hintRu: 'в чём? где?', formLez: iness },
        { labelRu: 'Мн. число', hintRu: 'абсолютив мн. ч.', formLez: pl },
      ],
    };
  }

  // 3. Verbs (single & compound with хьун / авун)
  if (partOfSpeech === 'verb') {
    if (clean.endsWith(' хьун')) {
      const prefix = clean.slice(0, -5).trim();
      return {
        kind: 'conjugation',
        titleRu: 'Временные формы глагола',
        verifiedStem: true,
        rows: [
          { labelRu: 'Масдар', hintRu: 'начальная форма', formLez: clean },
          { labelRu: 'Настоящее', hintRu: 'сейчас', formLez: `${prefix} жезва` },
          { labelRu: 'Настоящее (отриц.)', hintRu: 'не...', formLez: `${prefix} жезвач` },
          { labelRu: 'Прошедшее', hintRu: 'совершилось', formLez: `${prefix} хьана` },
          { labelRu: 'Будущее / общее', hintRu: 'будет', formLez: `${prefix} жеда` },
          { labelRu: 'Будущее (отриц.)', hintRu: 'не будет', formLez: `${prefix} жедач` },
        ],
      };
    }

    if (clean.endsWith(' авун')) {
      const prefix = clean.slice(0, -5).trim();
      return {
        kind: 'conjugation',
        titleRu: 'Временные формы глагола',
        verifiedStem: true,
        rows: [
          { labelRu: 'Масдар', hintRu: 'начальная форма', formLez: clean },
          { labelRu: 'Настоящее', hintRu: 'сейчас', formLez: `${prefix} ийизва` },
          { labelRu: 'Настоящее (отриц.)', hintRu: 'не...', formLez: `${prefix} ийизвач` },
          { labelRu: 'Прошедшее', hintRu: 'совершилось', formLez: `${prefix} авуна` },
          { labelRu: 'Будущее / общее', hintRu: 'сделает', formLez: `${prefix} ийида` },
          { labelRu: 'Запретив', hintRu: 'не делай!', formLez: `${prefix} ийимир` },
        ],
      };
    }

    if (!clean.includes(' ')) {
      const att = ATTESTED_VERBS[clean];
      if (att) {
        return {
          kind: 'conjugation',
          titleRu: 'Временные формы глагола',
          verifiedStem: true,
          rows: [
            { labelRu: 'Масдар', hintRu: 'начальная форма', formLez: clean },
            { labelRu: 'Настоящее', hintRu: 'сейчас (-зва)', formLez: att.pres },
            { labelRu: 'Настоящее (отриц.)', hintRu: 'не... (-звач)', formLez: `${att.pres}ч` },
            { labelRu: 'Прошедшее', hintRu: 'совершилось (-на)', formLez: att.past },
            { labelRu: 'Будущее / общее', hintRu: 'будет (-да)', formLez: att.fut },
            { labelRu: 'Запретив', hintRu: 'не делай! (-мир)', formLez: att.impNeg },
          ],
        };
      }

      if (clean.endsWith('ун') || clean.endsWith('ин')) {
        const stem = clean.slice(0, -2);
        return {
          kind: 'conjugation',
          titleRu: 'Временные формы глагола',
          verifiedStem: false,
          rows: [
            { labelRu: 'Масдар', hintRu: 'начальная форма', formLez: clean },
            { labelRu: 'Настоящее', hintRu: 'сейчас (-зава)', formLez: `${stem}зава` },
            { labelRu: 'Настоящее (отриц.)', hintRu: 'не... (-завач)', formLez: `${stem}завач` },
            { labelRu: 'Прошедшее', hintRu: 'совершилось (-на)', formLez: `${stem}на` },
            { labelRu: 'Будущее / общее', hintRu: 'будет (-да)', formLez: `${stem}да` },
            { labelRu: 'Запретив', hintRu: 'не делай! (-мир)', formLez: `${stem}мир` },
          ],
        };
      }
    }
  }

  return null;
}
