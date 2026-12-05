import type { Lang } from "./i18n";

const FAMILY_MESSAGES = [
  "¡Feliz Navidad, {player}! Que el 2027 te llene de salud y alegría. ¡Te queremos muchísimo! 🎄",
  "{player}, eres el mejor regalo de esta familia. Que el año nuevo te traiga todo lo que sueñas ❤️",
  "Que esta Navidad esté llena de abrazos para ti, {player}. ¡Feliz Año Nuevo! 🎁",
  "Gracias por ser parte de nuestra vida, {player}. Te deseo paz, amor y mucha salud en el 2027 ✨",
  "{player}, que la Navidad te abrace fuerte y el 2027 te traiga los éxitos que mereces. Te queremos 💛",
  "Feliz Navidad, {player}. Que tus sueños se cumplan este año nuevo y que nunca te falte nuestro amor 🌟",
  "{player}, te queremos con todo el corazón. Que el 2027 llegue con salud, paz y mucha alegría 🎄",
  "Para ti, {player}, un deseo de Nochebuena: paz en casa, salud de sobra y un 2027 brillante ✨",
  "{player}, esta familia te ama. Que la Navidad te encuentre sonriendo y el año nuevo te colme de alegría 🎁",
  "Que cada día del 2027 te acerque a lo que sueñas, {player}. Feliz Navidad y te queremos muchísimo ❤️",
  "{player}, gracias por tu luz. Te deseo una Navidad dulce y un año nuevo lleno de éxitos 🌟",
  "Un abrazo enorme, {player}. Que esta Navidad y todo el 2027 estén llenos de amor y salud 🎄",
  "{player}, ojalá el año nuevo te devuelva multiplicado todo el cariño que das. ¡Feliz Navidad! 💛",
  "Te queremos, {player}, hoy y en el 2027. Que la paz y la alegría se queden contigo ✨",
  "{player}, que los sueños que guardas se cumplan este año nuevo. Feliz Navidad, con todo nuestro amor 🎁",
  "Feliz Navidad, {player}. Eres un tesoro de esta familia y te deseamos salud y éxitos en el 2027 ❤️",
  "{player}, que esta Nochebuena te sepa a hogar. Te amamos y te deseamos un año nuevo en paz 🌟",
  "Para el 2027, {player}, pedimos salud, alegría y que cada sueño tuyo encuentre su camino. Te queremos 🎄",
  "{player}, gracias por hacer esta familia más bonita. Feliz Navidad y un año nuevo lleno de amor 💛",
  "Que no te falte un abrazo, {player}. Feliz Navidad y que el 2027 te traiga paz y sueños cumplidos ✨",
  "{player}, te queremos más de lo que cabe en una tarjeta. Salud, alegría y éxitos para tu año nuevo 🎁",
  "Feliz Año Nuevo, {player}. Que la Navidad te deje el corazón lleno y el 2027 te abra puertas lindas ❤️",
  "{player}, esta Navidad celebramos tenerte. Que el año nuevo te regale salud y mucha paz 🌟",
  "Te mando cariño del bueno, {player}. Que el 2027 sea el año de tus éxitos y de tus sueños cumplidos 🎄",
  "{player}, que la alegría de esta Navidad te acompañe todos los meses del 2027. Te queremos 💛",
  "Un deseo solo para ti, {player}: paz, amor y salud. Feliz Navidad y feliz año nuevo ✨",
  "{player}, eres parte de lo mejor que nos ha pasado. Que el 2027 te trate con la misma dulzura 🎁",
  "Feliz Navidad, {player}. Que tus días vengan con salud, tus noches con paz y tus sueños con alas ❤️",
  "{player}, te abrazamos desde aquí. Que el año nuevo te encuentre fuerte, alegre y muy amado 🌟",
  "Gracias por tu risa, {player}. Te deseamos una Navidad tibia y un 2027 lleno de éxitos 🎄",
  "{player}, que se cumplan los sueños que todavía no le has contado a nadie. Feliz Navidad, te queremos 💛",
  "Esta familia te elige todos los días, {player}. Paz, salud y alegría para tu 2027 ✨",
  "{player}, ojalá el año nuevo te sorprenda con buenas noticias. Feliz Navidad, con mucho amor 🎁",
  "Te queremos cerquita, {player}. Que la Navidad te cuide y el 2027 te traiga la paz que buscas ❤️",
  "{player}, que cada meta del año nuevo se vuelva un éxito. Feliz Navidad, estamos orgullosos de ti 🌟",
  "Un corazón navideño para ti, {player}. Salud para disfrutar, alegría para compartir y amor para quedarte 🎄",
  "{player}, que el 2027 empiece con un abrazo y termine con sueños cumplidos. Te queremos muchísimo 💛",
  "Feliz Navidad, {player}. Gracias por caminar con nosotros. Te deseo paz y mucha salud en el año nuevo ✨",
  "{player}, eres amor de esta casa. Que la Navidad te mime y el 2027 te llene de alegría 🎁",
  "Para ti va este deseo, {player}: que nada te quite la paz y que el año nuevo cumpla lo que sueñas. Te queremos ❤️",
  "{player}, que la estrella de Navidad te encuentre bien y el 2027 te traiga éxitos que celebrar juntos 🌟",
  "Te queremos, {player}, en Navidad y cuando el calendario cambie. Salud, paz y sueños cumplidos en el 2027 🎄",
] as const;

const DOG_MESSAGES = [
  "¡Guau! Feliz Navidad, {player}. Que el 2027 te traiga salud y muchos paseos juntos. Te quiero 🐶",
  "{player}, muevo la cola por ti. Eres mi regalo favorito. ¡Feliz Año Nuevo! 🐾",
  "¡Guau, {player}! Te quiero con todo mi hocico. Que esta Navidad esté llena de abrazos 🐶",
  "{player}, olfateé un 2027 lleno de alegría para ti. Feliz Navidad, humano del corazón 💛",
  "Un lametón de Navidad, {player}. Que el año nuevo te dé paz, salud y sueños cumplidos 🐶",
  "{player}, duermo mejor cuando estás cerca. Te quiero. ¡Feliz Navidad y feliz 2027! 🐾",
  "¡Guau! {player}, gracias por ser mi familia. Te deseo éxitos y mucha alegría este año nuevo 🐶",
  "{player}, guardo mi hueso y te doy mi corazón. Feliz Navidad, te quiero muchísimo ❤️",
  "Desde mi camita, {player}, te deseo paz y salud en el 2027. ¡Guau, feliz Navidad! 🐶",
  "{player}, si pudiera pedir un deseo sería más días contigo. Feliz Año Nuevo, te amo 🐾",
] as const;

const DRAGON_MESSAGES = [
  "¡Feliz Navidad, {player}! Este dragoncito te quiere y te desea salud y alegría en el 2027 🦎",
  "{player}, desde mi terrario te mando sol y cariño. Que el año nuevo cumpla tus sueños ✨",
  "Un dragón barbudo muy enamorado de ti, {player}. Feliz Navidad y feliz año nuevo 💛",
  "{player}, ojalá el 2027 te traiga paz, éxitos y días tan cálidos como mi roca. Te quiero 🦎",
  "Gracias por cuidarme, {player}. Esta Navidad te deseo abrazos y mucha salud ❤️",
  "{player}, muevo la cabeza de gusto al verte. Que tu año nuevo esté lleno de alegría 🦎",
  "Te quiero, {player}, con escamas y todo. Feliz Navidad, que se cumplan tus sueños en el 2027 🌟",
  "{player}, si el sol sale para mí, el cariño sale para ti. Paz y salud este año nuevo 🦎",
  "Feliz Año Nuevo, {player}. Tu dragoncito te desea éxitos y una Navidad llena de amor 💛",
  "{player}, eres mi humano favorito. Que el 2027 te trate bonito. ¡Feliz Navidad! 🦎",
] as const;

const SELF_MESSAGES = [
  "¡Feliz Navidad, {player}! Te encontraste y eres un regalo. Que el 2027 te llene de salud y alegría 🎄",
  "{player}, quererte también es un regalo de Navidad. Te mereces paz, amor y sueños cumplidos ❤️",
  "Hola, {player}. Eres suficiente y muy querido. Feliz Año Nuevo, con todo mi cariño 🎁",
  "{player}, esta Navidad date el abrazo que das a los demás. Te deseo un 2027 brillante ✨",
  "Te elegiste, {player}, y eso también es amor. Salud, alegría y éxitos para tu año nuevo 💛",
  "{player}, felices Navidades para ti, de ti. Que el 2027 cumpla lo que sueñas 🌟",
  "Eres un regalo, {player}. Cuídate, quiérete y que la paz te acompañe todo el año nuevo 🎄",
  "{player}, mereces la misma ternura que regalas. Feliz Navidad y un 2027 lleno de amor ❤️",
] as const;

const FAMILY_EN = [
  "Merry Christmas, {player}! May 2027 fill you with health and joy. We love you so much! 🎄",
  "{player}, you are this family's best gift. May the new year bring you everything you dream of ❤️",
  "May this Christmas be full of hugs for you, {player}. Happy New Year! 🎁",
  "Thank you for being part of our life, {player}. I wish you peace, love, and lots of health in 2027 ✨",
  "{player}, may Christmas hold you close and 2027 bring the success you deserve. We love you 💛",
  "Merry Christmas, {player}. May your dreams come true this new year, and may you always have our love 🌟",
  "{player}, we love you with all our hearts. May 2027 arrive with health, peace, and lots of joy 🎄",
  "For you, {player}, a Christmas Eve wish: peace at home, plenty of health, and a bright 2027 ✨",
  "{player}, this family loves you. May Christmas find you smiling and the new year fill you with joy 🎁",
  "May every day of 2027 bring you closer to what you dream of, {player}. Merry Christmas, and we love you so much ❤️",
  "{player}, thank you for your light. I wish you a sweet Christmas and a new year full of success 🌟",
  "A huge hug, {player}. May this Christmas and all of 2027 be full of love and health 🎄",
  "{player}, may the new year give back, multiplied, all the care you give. Merry Christmas! 💛",
  "We love you, {player}, today and in 2027. May peace and joy stay with you ✨",
  "{player}, may the dreams you keep come true this new year. Merry Christmas, with all our love 🎁",
  "Merry Christmas, {player}. You are a treasure in this family, and we wish you health and success in 2027 ❤️",
  "{player}, may this Christmas Eve feel like home. We love you and wish you a peaceful new year 🌟",
  "For 2027, {player}, we ask for health, joy, and a path for every dream of yours. We love you 🎄",
  "{player}, thank you for making this family more beautiful. Merry Christmas and a new year full of love 💛",
  "May a hug always find you, {player}. Merry Christmas, and may 2027 bring you peace and dreams come true ✨",
  "{player}, we love you more than a card can hold. Health, joy, and success for your new year 🎁",
  "Happy New Year, {player}. May Christmas leave your heart full and 2027 open lovely doors ❤️",
  "{player}, this Christmas we celebrate having you. May the new year give you health and plenty of peace 🌟",
  "Sending you the good kind of love, {player}. May 2027 be the year of your successes and your dreams come true 🎄",
  "{player}, may the joy of this Christmas stay with you through every month of 2027. We love you 💛",
  "A wish just for you, {player}: peace, love, and health. Merry Christmas and Happy New Year ✨",
  "{player}, you are part of the best thing that has happened to us. May 2027 treat you with the same sweetness 🎁",
  "Merry Christmas, {player}. May your days come with health, your nights with peace, and your dreams with wings ❤️",
  "{player}, we hug you from here. May the new year find you strong, glad, and very loved 🌟",
  "Thank you for your laugh, {player}. We wish you a warm Christmas and a 2027 full of success 🎄",
  "{player}, may the dreams you have not told anyone yet come true. Merry Christmas, we love you 💛",
  "This family chooses you every day, {player}. Peace, health, and joy for your 2027 ✨",
  "{player}, may the new year surprise you with good news. Merry Christmas, with so much love 🎁",
  "We love you up close, {player}. May Christmas take care of you and 2027 bring the peace you are looking for ❤️",
  "{player}, may every goal of the new year become a success. Merry Christmas, we are proud of you 🌟",
  "A Christmas heart for you, {player}. Health to enjoy, joy to share, and love to keep 🎄",
  "{player}, may 2027 start with a hug and end with dreams come true. We love you so much 💛",
  "Merry Christmas, {player}. Thank you for walking with us. I wish you peace and lots of health in the new year ✨",
  "{player}, you are the love of this home. May Christmas spoil you and 2027 fill you with joy 🎁",
  "This wish is for you, {player}: may nothing steal your peace, and may the new year fulfill what you dream. We love you ❤️",
  "{player}, may the Christmas star find you well and 2027 bring successes we can celebrate together 🌟",
  "We love you, {player}, at Christmas and when the calendar turns. Health, peace, and dreams come true in 2027 🎄",
] as const;

const DOG_EN = [
  "Woof! Merry Christmas, {player}. May 2027 bring you health and lots of walks together. I love you 🐶",
  "{player}, I wag my tail for you. You are my favorite gift. Happy New Year! 🐾",
  "Woof, {player}! I love you with my whole snout. May this Christmas be full of hugs 🐶",
  "{player}, I sniffed out a 2027 full of joy for you. Merry Christmas, human of my heart 💛",
  "A Christmas lick for you, {player}. May the new year give you peace, health, and dreams come true 🐶",
  "{player}, I sleep better when you are close. I love you. Merry Christmas and happy 2027! 🐾",
  "Woof! {player}, thank you for being my family. I wish you success and lots of joy this new year 🐶",
  "{player}, I keep my bone and give you my heart. Merry Christmas, I love you so much ❤️",
  "From my little bed, {player}, I wish you peace and health in 2027. Woof, Merry Christmas! 🐶",
  "{player}, if I could make a wish it would be more days with you. Happy New Year, I love you 🐾",
] as const;

const DRAGON_EN = [
  "Merry Christmas, {player}! This little dragon loves you and wishes you health and joy in 2027 🦎",
  "{player}, from my terrarium I send you sunshine and love. May the new year fulfill your dreams ✨",
  "A bearded dragon very much in love with you, {player}. Merry Christmas and Happy New Year 💛",
  "{player}, may 2027 bring you peace, success, and days as warm as my rock. I love you 🦎",
  "Thank you for taking care of me, {player}. This Christmas I wish you hugs and lots of health ❤️",
  "{player}, I bob my head because I am glad to see you. May your new year be full of joy 🦎",
  "I love you, {player}, scales and all. Merry Christmas, may your dreams come true in 2027 🌟",
  "{player}, if the sun comes out for me, the love comes out for you. Peace and health this new year 🦎",
  "Happy New Year, {player}. Your little dragon wishes you success and a Christmas full of love 💛",
  "{player}, you are my favorite human. May 2027 treat you kindly. Merry Christmas! 🦎",
] as const;

const SELF_EN = [
  "Merry Christmas, {player}! You found yourself, and you are a gift. May 2027 fill you with health and joy 🎄",
  "{player}, loving yourself is a Christmas gift too. You deserve peace, love, and dreams come true ❤️",
  "Hello, {player}. You are enough, and very loved. Happy New Year, with all my care 🎁",
  "{player}, this Christmas give yourself the hug you give everyone else. I wish you a bright 2027 ✨",
  "You chose yourself, {player}, and that is love too. Health, joy, and success for your new year 💛",
  "{player}, merry Christmas to you, from you. May 2027 fulfill what you dream 🌟",
  "You are a gift, {player}. Take care of yourself, love yourself, and may peace stay with you all new year 🎄",
  "{player}, you deserve the same tenderness you give. Merry Christmas and a 2027 full of love ❤️",
] as const;

const DOGS = new Set(["mickey", "coco", "max", "bella"]);

const POOLS = {
  es: { family: FAMILY_MESSAGES, dog: DOG_MESSAGES, dragon: DRAGON_MESSAGES, self: SELF_MESSAGES },
  en: { family: FAMILY_EN, dog: DOG_EN, dragon: DRAGON_EN, self: SELF_EN },
} as const;

export type PoolKind = keyof (typeof POOLS)["es"];

export function poolKind(characterId: string, playerId: string): PoolKind {
  if (characterId === playerId) return "self";
  if (DOGS.has(characterId)) return "dog";
  if (characterId === "cookie") return "dragon";
  return "family";
}

export function messagePool(characterId: string, playerId: string, lang: Lang = "es"): readonly string[] {
  return POOLS[lang][poolKind(characterId, playerId)];
}

export function fillMessage(template: string, playerName: string): string {
  return template.split("{player}").join(playerName);
}

/** Picks a line that has not been used yet in this game. Falls back to the pool if every line was shown. */
export function pickMessage(pool: readonly string[], used: readonly string[], rng: () => number = Math.random): string {
  const fresh = pool.filter((line) => !used.includes(line));
  const choices = fresh.length > 0 ? fresh : pool;
  const index = Math.min(choices.length - 1, Math.floor(rng() * choices.length));
  return choices[index] ?? pool[0] ?? "";
}
