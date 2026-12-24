// Reading content. Syllable and word ids are the names of the narration clips in audio/clips.json.
const SYL = {ma:'מַ',sa:'סַ',ba:'בַּ',la:'לַ',da:'דַּ',na:'נַ',ra:'רַ',sha:'שַׁ',ga:'גַּ',ta:'תַּ',ka:'קַ',pa:'פַּ',kha:'חַ',
  mi:'מִי',mo:'מוֹ',mu:'מוּ',me:'מֶ',li:'לִי',lo:'לוֹ',lu:'לוּ',le:'לֶ',si:'סִי',so:'סוֹ',su:'סוּ',se:'סֶ',ni:'נִי',no:'נוֹ',nu:'נוּ',ne:'נֶ',ri:'רִי',ro:'רוֹ',ru:'רוּ',re:'רֶ'};
const LIKE = {ma:'mayim',sa:'saba',ba:'bayit',la:'layla',da:'dag',na:'nakhash',ra:'rakevet',sha:'shaon',ga:'gamal',ta:'tapuakh',ka:'karnaf',pa:'parpar',kha:'khatul'};
// word: [[written part, clip id], ...], picture. A part whose clip is '=' closes the word, so it plays the whole word.
const W = {
  mayim:[[],'droplet'], bayit:[[],'house'], layla:[[],'crescent-moon'], tapuakh:[[],'red-apple'], karnaf:[[],'rhinoceros'],
  vered:[[],'rose'], zebra:[[],'zebra'], tavas:[[],'peacock'], melekh:[[],'KING'],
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
  {name:'מחברים', glyph:'סַבָּא', about:'שתי הברות פתוחות נפגשות ונהיית מילה: סַ + בָּא', rides:[{signs:1,letters:['l_alef'],words:['saba','aba']},{letters:['l_he'],words:['para','lama']},{words:['khala','banana']},{letters:['l_tet'],words:['matana','batata']}]},
  {name:'עוד צלילים', glyph:'לִי', about:'הצלילים אִי, אוֹ, אוּ, אֶה, ומילים כמו פִּיצָה ועוּגָה', rides:[{vow:['mi','mo','mu','me']},{sounds:['l','l'],letters:['l_tsadi'],words:['ima','pitsa','sira']},{sounds:['s','s'],letters:['l_ayin','l_vav'],words:['oto','uga','yoyo']},{sounds:['n','r'],words:['kafe','bua','betsa','mora']}]},
  {name:'סוגרים', glyph:'דָּג', about:'מילים קצרות שנסגרות באות אחרונה: דָּג, סַל, תּוּת', rides:[{letters:['f_pe'],words:['sal','sus','ner','af']},{letters:['f_nun'],words:['pil','shen','har','kos']},{letters:['l_yod'],words:['dag','yad','tsav','kof']},{letters:['f_tsadi'],words:['levw','tut','khut','ets']}]},
  {name:'מילים', glyph:'כַּדּוּר', about:'מילים שלמות: קוראים ומתאימים לתמונה', rides:[{letters:['l_kaf'],words:['kadur','balon','perakh','khatul']},{words:['kelev','shaon','shemesh','limon']},{letters:['l_zayin'],words:['gezer','sefer','kise','arnav']},{words:['parpar','gamal','rakevet','nakhash']}]},
  {name:'משפטים', glyph:'דָּן אָכַל', about:'משפטים קצרים של שתיים או שלוש מילים', rides:[{sent:['s1','s2','s3']},{sent:['s4','s5','s6']},{sent:['s7','s8','s9']},{sent:['s10','s11','s12']}]},
];
// spelling of words that are only heard, not built from parts
const TXT = {mayim:'מַיִם',bayit:'בַּיִת',layla:'לַיְלָה',tapuakh:'תַּפּוּחַ',karnaf:'קַרְנָף',vered:'וֶרֶד',zebra:'זֶבְּרָה',tavas:'טַוָּס',melekh:'מֶלֶךְ',glida:'גְּלִידָה'};
// the alphabet: name clip -> letter, syllable that opens the example word (text, clip), example word, and the final form with its own example
const AB = {l_alef:['א','אַ','a','arnav'],l_bet:['ב','בַּ','ba','bayit'],l_gimel:['ג','גָּ','ga','gamal'],l_dalet:['ד','דָּ','da','dag'],l_he:['ה','הַ','ha2','har'],l_vav:['ו','וֶ','','vered'],
  l_zayin:['ז','זֶ','','zebra'],l_het:['ח','חָ','kha','khatul'],l_tet:['ט','טַ','ta','tavas'],l_yod:['י','יָ','ya','yad'],l_kaf:['כ','כַּ','ka','kadur','f_kaf','ך','melekh'],l_lamed:['ל','לַ','la','layla'],
  l_mem:['מ','מַ','ma','mayim','f_mem','ם','mayim'],l_nun:['נ','נָ','na','nakhash','f_nun','ן','balon'],l_samekh:['ס','סַ','sa','saba'],l_ayin:['ע','עֵ','e','ets'],l_pe:['פ','פַּ','pa','parpar','f_pe','ף','af'],
  l_tsadi:['צ','צָ','tsa','tsav','f_tsadi','ץ','ets'],l_qof:['ק','קַ','ka','karnaf'],l_resh:['ר','רַ','ra','rakevet'],l_shin:['ש','שָׁ','sha','shaon'],l_tav:['ת','תַּ','ta','tapuakh']};
// vowel signs: mark, sound (index into the syllables of a letter), and whether it lives only under a guttural letter
const NIK = {n_kamats:['ָ','a'],n_patah:['ַ','a'],n_hirik:['ִ','i'],n_holam:['וֹ','o'],n_shuruk:['וּ','u'],n_kubuts:['ֻ','u'],n_tsere:['ֵ','e'],n_segol:['ֶ','e'],n_shva:['ְ',''],n_hpatah:['ֲ','a',1],n_hkamats:['ֳ','o',1],n_hsegol:['ֱ','e',1]};
const NL = {א:{a:'a',i:'i',o:'o',u:'u',e:'e'},מ:{a:'ma',i:'mi',o:'mo',u:'mu',e:'me'},ל:{a:'la',i:'li',o:'lo',u:'lu',e:'le'},ס:{a:'sa',i:'si',o:'so',u:'su',e:'se'},נ:{a:'na',i:'ni',o:'no',u:'nu',e:'ne'},ר:{a:'ra',i:'ri',o:'ro',u:'ru',e:'re'}};
// letters whose dot changes the sound
const DOT = {ב:[['בַּ','ba'],['בַ','va']],כ:[['כַּ','ka'],['כַ','kha']],פ:[['פֶּ','pe'],['פֶ','fe']],ש:[['שַׁ','sha'],['שַׂ','sa']]};
// letters that look alike, and letters that sound alike
const LOOK = ['בכפ','דר','החת','וזין','טמסם','עצץ','גנ','כף','ךףץן'], SOUND = ['אעה','טת','קכ','חכך','סש','בו'];
const FRIENDS = {train:['bear','koala','lion','penguin','panda','giraffe','fox','monkey','tiger','frog','owl','teddy-bear'],garden:['butterfly','lady-beetle','honeybee','bird','hedgehog','baby-chick','frog','duck','mouse','dove','chipmunk','worm']};
const EXTRA = ['snail','soft-ice-cream','rock','mushroom','house','world-map'];
if (typeof module !== 'undefined') module.exports = {SYL, LIKE, W, S, LEVELS, FRIENDS, EXTRA};
