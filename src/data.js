// Reading content. Syllable and word ids are the names of the narration clips in audio/clips.json.
const SYL = {ma:'מַ',sa:'סַ',ba:'בַּ',la:'לַ',da:'דַּ',na:'נַ',ra:'רַ',sha:'שַׁ',ga:'גַּ',ta:'תַּ',ka:'קַ',pa:'פַּ',kha:'חַ',
  mi:'מִי',mo:'מוֹ',mu:'מוּ',me:'מֶ',li:'לִי',lo:'לוֹ',lu:'לוּ',le:'לֶ',si:'סִי',so:'סוֹ',su:'סוּ',se:'סֶ',ni:'נִי',no:'נוֹ',nu:'נוּ',ne:'נֶ',ri:'רִי',ro:'רוֹ',ru:'רוּ',re:'רֶ'};
const LIKE = {ma:'mayim',sa:'saba',ba:'bayit',la:'layla',da:'dag',na:'nakhash',ra:'rakevet',sha:'shaon',ga:'gamal',ta:'tapuakh',ka:'karnaf',pa:'parpar',kha:'khatul'};
// word: [[written part, clip id], ...], picture. A part whose clip is '=' closes the word, so it plays the whole word.
const W = {
  mayim:[[],'droplet'], bayit:[[],'house'], layla:[[],'crescent-moon'], tapuakh:[[],'red-apple'], karnaf:[[],'rhinoceros'],
  saba:[[['סַ','sa'],['בָּא','ba']],'old-man'], aba:[[['אַ','a'],['בָּא','ba']],'man-beard'],
  para:[[['פָּ','pa'],['רָה','ra']],'cow'], lama:[[['לָ','la'],['מָה','ma']],'llama'],
  khala:[[['חַ','kha'],['לָּה','la']],'bread'], banana:[[['בָּ','ba'],['נָ','na'],['נָה','na']],'banana'],
  matana:[[['מַ','ma'],['תָּ','ta'],['נָה','na']],'wrapped-gift'], batata:[[['בָּ','ba'],['טָ','ta'],['טָה','ta']],'roasted-sweet-potato'],
  ima:[[['אִ','i'],['מָּא','ma']],'woman'], pitsa:[[['פִּי','pi'],['צָה','tsa']],'pizza'], sira:[[['סִי','si'],['רָה','ra']],'sailboat'],
  oto:[[['אוֹ','o'],['טוֹ','to']],'automobile'], uga:[[['עוּ','u'],['גָה','ga']],'shortcake'], yoyo:[[['יוֹ','yo'],['יוֹ','yo']],'yo-yo'],
  kafe:[[['קָ','ka'],['פֶה','fe']],'hot-beverage'], bua:[[['בּוּ','bu'],['עָה','a']],'bubbles'], betsa:[[['בֵּי','be'],['צָה','tsa']],'egg'], mora:[[['מוֹ','mo'],['רָה','ra']],'woman-teacher'],
  dag:[[['דָּ','da'],['ג','=']],'tropical-fish'], sal:[[['סַ','sa'],['ל','=']],'basket'], tut:[[['תּוּ','tu'],['ת','=']],'strawberry'], sus:[[['סוּ','su'],['ס','=']],'horse'],
  yad:[[['יָ','ya'],['ד','=']],'raised-hand'], ets:[[['עֵ','e'],['ץ','=']],'deciduous-tree'], ner:[[['נֵ','ne'],['ר','=']],'candle'], af:[[['אַ','a'],['ף','=']],'nose'],
  pil:[[['פִּי','pi'],['ל','=']],'elephant'], levw:[[['לֵ','le_'],['ב','=']],'red-heart'], kof:[[['קוֹ','ko'],['ף','=']],'monkey'], shen:[[['שֵׁ','she'],['ן','=']],'tooth'],
  tsav:[[['צָ','tsa'],['ב','=']],'turtle'], kos:[[['כּוֹ','ko'],['ס','=']],'cup-with-straw'], har:[[['הַ','ha'],['ר','=']],'mountain'], khut:[[['חוּ','khu'],['ט','=']],'thread'],
  kadur:[[['כַּ','ka'],['דּוּר','dur']],'soccer-ball'], balon:[[['בָּ','ba'],['לוֹן','lon']],'balloon'], perakh:[[['פֶּ','pe'],['רַח','rakh']],'tulip'], khatul:[[['חָ','kha'],['תוּל','tul']],'cat'],
  kelev:[[['כֶּ','ke'],['לֶב','lev']],'dog'], shaon:[[['שָׁ','sha'],['עוֹן','on']],'alarm-clock'], shemesh:[[['שֶׁ','she'],['מֶשׁ','mesh']],'sun'], limon:[[['לִי','li'],['מוֹן','mon']],'lemon'],
  gezer:[[['גֶּ','ge'],['זֶר','zer']],'carrot'], sefer:[[['סֵ','se'],['פֶר','fer']],'green-book'], kise:[[['כִּ','ki'],['סֵּא','se']],'chair'], arnav:[[['אַרְ','ar'],['נָב','nav']],'rabbit'],
  parpar:[[['פַּרְ','par'],['פַּר','par']],'butterfly'], gamal:[[['גָּ','ga'],['מָל','mal']],'camel'], rakevet:[[['רַ','ra'],['כֶּ','ke'],['בֶת','vet']],'locomotive'], nakhash:[[['נָ','na'],['חָשׁ','khash']],'snake'],
};
// sentence: words, main picture, second picture, how they sit together
const S = {
  s1:['דָּן אָכַל גְּלִידָה','boy','soft-ice-cream','near'], s2:['הַכֶּלֶב יָשֵׁן','dog','zzz','up'], s3:['סַבָּא קוֹרֵא סֵפֶר','old-man','open-book','near'],
  s4:['הַקּוֹף אָכַל בָּנָנָה','monkey','banana','near'], s5:['לַפִּיל יֵשׁ בָּלוֹן','elephant','balloon','up'], s6:['אַבָּא שׁוֹתֶה קָפֶה','man-beard','hot-beverage','near'],
  s7:['לְאִמָּא יֵשׁ פֶּרַח','woman','tulip','near'], s8:['הָאַרְנָב אוֹהֵב גֶּזֶר','rabbit','carrot','near'], s9:['הֶחָתוּל עַל הַכִּסֵּא','cat','chair','on'],
  s10:['הַצָּב נוֹסֵעַ בָּאוֹטוֹ','turtle','automobile','on'], s11:['הַנָּחָשׁ אָכַל עוּגָה','snake','shortcake','near'], s12:['הַפָּרָה רוֹצָה תּוּת','cow','strawberry','near'],
};
// pictures a child could mix up are never offered together
const CLASH = [['saba','aba'],['ima','mora'],['kafe','kos'],['perakh','ets'],['khala','batata'],['s3','s6'],['uga','pitsa']];
const LEVELS = [
  {name:'צלילים', glyph:'מַ', about:'אות אחת עם צליל אָה: מַ, סַ, בַּ', rides:[{meet:['ma','sa','ba']},{meet:['la','da','na']},{meet:['ra','sha','ga']},{meet:['ta','ka','pa','kha']}]},
  {name:'מחברים', glyph:'סַבָּא', about:'שתי הברות פתוחות נפגשות ונהיית מילה: סַ + בָּא', rides:[{signs:1,words:['saba','aba']},{words:['para','lama']},{words:['khala','banana']},{words:['matana','batata']}]},
  {name:'עוד צלילים', glyph:'לִי', about:'הצלילים אִי, אוֹ, אוּ, אֶה, ומילים כמו פִּיצָה ועוּגָה', rides:[{vow:['mi','mo','mu','me']},{sounds:['l','l'],words:['ima','pitsa','sira']},{sounds:['s','s'],words:['oto','uga','yoyo']},{sounds:['n','r'],words:['kafe','bua','betsa','mora']}]},
  {name:'סוגרים', glyph:'דָּג', about:'מילים קצרות שנסגרות באות אחרונה: דָּג, סַל, תּוּת', rides:[{words:['dag','sal','tut','sus']},{words:['yad','ets','ner','af']},{words:['pil','levw','kof','shen']},{words:['tsav','kos','har','khut']}]},
  {name:'מילים', glyph:'כַּדּוּר', about:'מילים שלמות: קוראים ומתאימים לתמונה', rides:[{words:['kadur','balon','perakh','khatul']},{words:['kelev','shaon','shemesh','limon']},{words:['gezer','sefer','kise','arnav']},{words:['parpar','gamal','rakevet','nakhash']}]},
  {name:'משפטים', glyph:'דָּן אָכַל', about:'משפטים קצרים של שתיים או שלוש מילים', rides:[{sent:['s1','s2','s3']},{sent:['s4','s5','s6']},{sent:['s7','s8','s9']},{sent:['s10','s11','s12']}]},
];
if (typeof module !== 'undefined') module.exports = {SYL, LIKE, W, S, LEVELS};
