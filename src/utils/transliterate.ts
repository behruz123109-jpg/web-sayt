export type ScriptMode = 'latin-modern' | 'latin-legacy' | 'cyrillic';

function normalizeApostrophes(text: string): string {
  return text.replace(/[\u2018\u2019\u02BB\u02BC\u0060\u00B4']/g, "'");
}

/**
 * Hozirgi o'zbek lotin alifbosi -> Kirillcha
 */
export function modernLatinToCyrillic(input: string): string {
  if (!input) return '';
  let text = normalizeApostrophes(input);

  text = text
    .replace(/O'/g, 'Ў')
    .replace(/o'/g, 'ў')
    .replace(/G'/g, 'Ғ')
    .replace(/g'/g, 'ғ');

  const digraphs: [RegExp, string][] = [
    [/SH/g, 'Ш'],
    [/Sh/g, 'Ш'],
    [/sh/g, 'ш'],
    [/CH/g, 'Ч'],
    [/Ch/g, 'Ч'],
    [/ch/g, 'ч'],
    [/YO/g, 'Ё'],
    [/Yo/g, 'Ё'],
    [/yo/g, 'ё'],
    [/YU/g, 'Ю'],
    [/Yu/g, 'Ю'],
    [/yu/g, 'ю'],
    [/YA/g, 'Я'],
    [/Ya/g, 'Я'],
    [/ya/g, 'я'],
    [/YE/g, 'Е'],
    [/Ye/g, 'Е'],
    [/ye/g, 'е'],
    [/TS/g, 'Ц'],
    [/Ts/g, 'Ц'],
    [/ts/g, 'ц'],
  ];

  for (const [pattern, replacement] of digraphs) {
    text = text.replace(pattern, replacement);
  }

  text = text.replace(/'/g, 'ъ');

  text = text.replace(/(^|[\s\n.,!?;:()[\]"«»-])E/g, '$1Э');
  text = text.replace(/(^|[\s\n.,!?;:()[\]"«»-])e/g, '$1э');

  const singleMap: Record<string, string> = {
    A: 'А', a: 'а',
    B: 'Б', b: 'б',
    D: 'Д', d: 'д',
    E: 'Е', e: 'е',
    F: 'Ф', f: 'ф',
    G: 'Г', g: 'г',
    H: 'Ҳ', h: 'ҳ',
    I: 'И', i: 'и',
    J: 'Ж', j: 'ж',
    K: 'К', k: 'к',
    L: 'Л', l: 'л',
    M: 'М', m: 'м',
    N: 'Н', n: 'н',
    O: 'О', o: 'о',
    P: 'П', p: 'п',
    Q: 'Қ', q: 'қ',
    R: 'Р', r: 'р',
    S: 'С', s: 'с',
    T: 'Т', t: 'т',
    U: 'У', u: 'у',
    V: 'В', v: 'в',
    X: 'Х', x: 'х',
    Y: 'Й', y: 'й',
    Z: 'З', z: 'з',
  };

  return text
    .split('')
    .map((char) => singleMap[char] ?? char)
    .join('');
}

/**
 * Kirillcha -> Hozirgi o'zbek lotin alifbosi
 */
export function cyrillicToModernLatin(input: string): string {
  if (!input) return '';
  let text = input;

  text = text.replace(/([аеёиоуўэюяАЕЁИОУЎЭЮЯ])ц/g, '$1ts');
  text = text.replace(/([аеёиоуўэюяАЕЁИОУЎЭЮЯ])Ц/g, '$1TS');
  text = text.replace(/Ц/g, 'S').replace(/ц/g, 's');

  text = text.replace(
    /(^|[\s\n.,!?;:()[\]"«»-]|[аеёиоуўэюяАЕЁИОУЎЭЮЯ])Е/g,
    '$1Ye'
  );
  text = text.replace(
    /(^|[\s\n.,!?;:()[\]"«»-]|[аеёиоуўэюяАЕЁИОУЎЭЮЯ])е/g,
    '$1ye'
  );

  const map: Record<string, string> = {
    А: 'A', а: 'a',
    Б: 'B', б: 'b',
    В: 'V', в: 'v',
    Г: 'G', г: 'g',
    Д: 'D', д: 'd',
    Е: 'E', е: 'e',
    Ё: 'Yo', ё: 'yo',
    Ж: 'J', ж: 'j',
    З: 'Z', з: 'z',
    И: 'I', и: 'i',
    Й: 'Y', й: 'y',
    К: 'K', к: 'k',
    Л: 'L', л: 'l',
    М: 'M', м: 'm',
    Н: 'N', н: 'n',
    О: 'O', о: 'o',
    П: 'P', п: 'p',
    Р: 'R', р: 'r',
    С: 'S', с: 's',
    Т: 'T', т: 't',
    У: 'U', у: 'u',
    Ф: 'F', ф: 'f',
    Х: 'X', х: 'x',
    Ч: 'Ch', ч: 'ch',
    Ш: 'Sh', ш: 'sh',
    Ъ: 'ʼ', ъ: 'ʼ',
    Ь: '', ь: '',
    Э: 'E', э: 'e',
    Ю: 'Yu', ю: 'yu',
    Я: 'Ya', я: 'ya',
    Ў: 'O‘', ў: 'o‘',
    Қ: 'Q', қ: 'q',
    Ғ: 'G‘', ғ: 'g‘',
    Ҳ: 'H', ҳ: 'h',
  };

  return text
    .split('')
    .map((char) => map[char] ?? char)
    .join('');
}

/**
 * Hozirgi Lotin -> Eski Lotin (1993-yilgi belgilar: ç, ş, ğ, ı, ö)
 */
export function modernLatinToLegacyLatin(input: string): string {
  if (!input) return '';
  let text = normalizeApostrophes(input);

  text = text
    .replace(/O'/g, 'Ö')
    .replace(/o'/g, 'ö')
    .replace(/G'/g, 'Ğ')
    .replace(/g'/g, 'ğ')
    .replace(/SH/g, 'Ş')
    .replace(/Sh/g, 'Ş')
    .replace(/sh/g, 'ş')
    .replace(/CH/g, 'Ç')
    .replace(/Ch/g, 'Ç')
    .replace(/ch/g, 'ç');

  return text
    .split('')
    .map((ch) => (ch === 'I' ? 'İ' : ch))
    .join('');
}

/**
 * Eski Lotin (ç, ş, ğ, ö) -> Hozirgi Lotin
 */
export function legacyLatinToModernLatin(input: string): string {
  if (!input) return '';
  return input
    .replace(/Ö/g, "O'")
    .replace(/ö/g, "o'")
    .replace(/Ğ/g, "G'")
    .replace(/ğ/g, "g'")
    .replace(/Ş/g, 'Sh')
    .replace(/ş/g, 'sh')
    .replace(/Ç/g, 'Ch')
    .replace(/ç/g, 'ch')
    .replace(/İ/g, 'I');
}

/**
 * Istalgan alifbodan tanlangan alifboga o'girish
 */
export function convertBetweenScripts(
  text: string,
  from: ScriptMode,
  to: ScriptMode
): string {
  if (!text || from === to) return text;

  // Avval Hozirgi Lotin (yoki to'g'ridan-to'g'ri) ko'rinishga keltiramiz
  let modernLatin = text;
  if (from === 'cyrillic') {
    modernLatin = cyrillicToModernLatin(text);
  } else if (from === 'latin-legacy') {
    modernLatin = legacyLatinToModernLatin(text);
  }

  if (to === 'latin-modern') return modernLatin;
  if (to === 'cyrillic') return modernLatinToCyrillic(modernLatin);
  return modernLatinToLegacyLatin(modernLatin);
}

/**
 * UI matnlarini foydalanuvchi tanlagan alifboga moslab ko'rsatish
 */
export function uiText(modernText: string, script: ScriptMode): string {
  if (script === 'latin-modern') return modernText;
  return convertBetweenScripts(modernText, 'latin-modern', script);
}
