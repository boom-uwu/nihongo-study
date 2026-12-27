import {shuffle} from './core.js';
export {stageLessons,lessonScaffold,createLessonQuiz,validateLessonContent} from './stage-lessons.js';
// Original beginner material; no external dictionary, course or branded assets.
// Kana throughout the exercises; guides supply common written forms and readings.
const unit=(index,title,guide,rows)=>({index,title,guide,items:rows.map(([jp,romaji,meaning],i)=>({jp,romaji,meaning,concept:index===0?jp.split('を')[0]:index===2&&[4,5,6].includes(i)?'farewell':index===7&&[0,3].includes(i)?'kindness':jp}))});
export const stageUnits=[
 unit(0,'點食物和飲料','點餐時可以用「名詞＋を ください」（請給我…）。を 作助詞讀 o；ください 是禮貌的請求。おちゃ（お茶，茶）與 みず（水，水）都是飲料名稱。「ひとつ」是一份／一個的通用說法；在這些例句中不特別指定杯子等容器。',[
 ['みずを ください。','mizu o kudasai','請給我水。'],['おちゃを ください。','ocha o kudasai','請給我茶。'],['コーヒーを ください。','koohii o kudasai','請給我咖啡。'],['パンを ください。','pan o kudasai','請給我麵包。'],['ごはんを ください。','gohan o kudasai','請給我白飯。'],['スープを ください。','suupu o kudasai','請給我湯。'],['みずを ひとつ ください。','mizu o hitotsu kudasai','請給我一份水。'],['おちゃを ひとつ ください。','ocha o hitotsu kudasai','請給我一份茶。'],['パンを ひとつ ください。','pan o hitotsu kudasai','請給我一份麵包。'],['スープを ひとつ ください。','suupu o hitotsu kudasai','請給我一份湯。']]),
 unit(1,'用形容詞描述名詞','い形容詞可以直接接名詞，例如 おおきい かばん（大包包）；な形容詞接名詞時要加 な，例如 しずかな へや（安靜的房間）。不要把所有形容詞都加 な。常見寫法：大きい（おおきい）、小さい（ちいさい）、新しい（あたらしい）、古い（ふるい）。本單元先練肯定描述。',[
 ['おおきい かばん','ookii kaban','大的包包'],['ちいさい かばん','chiisai kaban','小的包包'],['あたらしい ほん','atarashii hon','新的書'],['ふるい ほん','furui hon','舊的書'],['あかい くつ','akai kutsu','紅色的鞋子'],['しろい くつ','shiroi kutsu','白色的鞋子'],['あたたかい おちゃ','atatakai ocha','溫暖的茶'],['つめたい みず','tsumetai mizu','冰涼的水'],['しずかな へや','shizukana heya','安靜的房間'],['きれいな へや','kireina heya','乾淨漂亮的房間']]),
 unit(2,'打招呼和說再見','依情境選招呼語：早上用 おはようございます，白天見面用 こんにちは，晚上見面用 こんばんは。こんにちは 的 は 讀 wa；こんばんは 也一樣。睡前的 おやすみなさい 不是晚上見面的招呼。さようなら 是道別；じゃあ、また 適合較輕鬆的「那麼，下次見」。',[
 ['おはようございます。','ohayou gozaimasu','早安（禮貌說法）。'],['こんにちは。','konnichiwa','你好（白天見面）。'],['こんばんは。','konbanwa','晚上好（見面時）。'],['おやすみなさい。','oyasuminasai','晚安（睡前）。'],['さようなら。','sayounara','再見。'],['じゃあ、また。','jaa, mata','那麼，下次見。'],['また あした。','mata ashita','明天見。'],['ありがとうございます。','arigatou gozaimasu','謝謝您。'],['どういたしまして。','dou itashimashite','不客氣。'],['はじめまして。','hajimemashite','初次見面，您好。']]),
 unit(3,'談論食物','說喜好用「名詞＋が すきです」（喜歡…）。說食物特徵可用「名詞＋は＋形容詞＋です」。は 作主題助詞讀 wa；が 讀 ga。おいしい 是好吃，あまい 是甜，からい 是辣。常見寫法：魚（さかな）、肉（にく）、野菜（やさい）、果物（くだもの）。',[
 ['パンが すきです。','pan ga suki desu','我喜歡麵包。'],['さかなが すきです。','sakana ga suki desu','我喜歡魚。'],['やさいが すきです。','yasai ga suki desu','我喜歡蔬菜。'],['くだものが すきです。','kudamono ga suki desu','我喜歡水果。'],['にくが すきです。','niku ga suki desu','我喜歡肉。'],['りんごは あまいです。','ringo wa amai desu','蘋果是甜的。'],['カレーは からいです。','karee wa karai desu','咖哩是辣的。'],['スープは あついです。','suupu wa atsui desu','湯是燙的。'],['アイスは つめたいです。','aisu wa tsumetai desu','冰淇淋是冰涼的。'],['ごはんは おいしいです。','gohan wa oishii desu','白飯很好吃。']]),
 unit(4,'談論國家和國籍','國名後加 じん（人）可以表示國籍，例如 にほんじん（日本人）。「わたしは …です」是「我是…」；「…から きました」是「從…來」。國籍和來處不是同一件事。常見寫法：日本（にほん）、台湾（たいわん）、中国（ちゅうごく）、韓国（かんこく）。',[
 ['わたしは にほんじんです。','watashi wa nihonjin desu','我是日本人。'],['わたしは たいわんじんです。','watashi wa taiwanjin desu','我是台灣人。'],['わたしは かんこくじんです。','watashi wa kankokujin desu','我是韓國人。'],['わたしは ちゅうごくじんです。','watashi wa chuugokujin desu','我是中國人。'],['わたしは アメリカじんです。','watashi wa amerikajin desu','我是美國人。'],['にほんから きました。','nihon kara kimashita','我從日本來。'],['たいわんから きました。','taiwan kara kimashita','我從台灣來。'],['かんこくから きました。','kankoku kara kimashita','我從韓國來。'],['ちゅうごくから きました。','chuugoku kara kimashita','我從中國來。'],['アメリカから きました。','amerika kara kimashita','我從美國來。']]),
 unit(5,'造否定句並回答問題','名詞句否定先學「では ありません」（不是…），其中 は 讀 wa。「ですか」把名詞句變成禮貌問句。はい 是是的；いいえ 是不是／不。回答時須看整句，不是看到 はい 就猜名詞。這裡練名詞句，不把此否定形式直接套用到所有動詞或い形容詞。',[
 ['これは ほんでは ありません。','kore wa hon dewa arimasen','這不是書。'],['これは かさでは ありません。','kore wa kasa dewa arimasen','這不是傘。'],['わたしは がくせいでは ありません。','watashi wa gakusei dewa arimasen','我不是學生。'],['ここは えきでは ありません。','koko wa eki dewa arimasen','這裡不是車站。'],['それは みずでは ありません。','sore wa mizu dewa arimasen','那不是水。'],['これは ほんですか。','kore wa hon desu ka','這是書嗎？'],['これは かさですか。','kore wa kasa desu ka','這是傘嗎？'],['はい、がくせいです。','hai, gakusei desu','是的，我是學生。'],['いいえ、せんせいでは ありません。','iie, sensei dewa arimasen','不，我不是老師。'],['はい、ここは えきです。','hai, koko wa eki desu','是的，這裡是車站。']]),
 unit(6,'談論你的物品','これ 指靠近說話者的東西，それ 指靠近對方的東西。「わたしの」是「我的」，の 連接擁有者與物品。例：これは わたしの ほんです（這是我的書）。「だれの」問「誰的」。常見寫法：本（ほん）、傘（かさ）、鍵（かぎ）、時計（とけい）。',[
 ['これは わたしの ほんです。','kore wa watashi no hon desu','這是我的書。'],['これは わたしの かさです。','kore wa watashi no kasa desu','這是我的傘。'],['これは わたしの かぎです。','kore wa watashi no kagi desu','這是我的鑰匙。'],['これは わたしの とけいです。','kore wa watashi no tokei desu','這是我的時鐘／手錶。'],['これは わたしの かばんです。','kore wa watashi no kaban desu','這是我的包包。'],['それは あなたの ほんですか。','sore wa anata no hon desu ka','那是你的書嗎？'],['それは あなたの かさですか。','sore wa anata no kasa desu ka','那是你的傘嗎？'],['これは だれの かぎですか。','kore wa dare no kagi desu ka','這是誰的鑰匙？'],['これは だれの かばんですか。','kore wa dare no kaban desu ka','這是誰的包包？'],['これは ともだちの ペンです。','kore wa tomodachi no pen desu','這是朋友的筆。']]),
 unit(7,'描述你的朋友','ともだち（友達）是朋友。談人的特徵可用「ともだちは …です」。しんせつ（親切）和 げんき（元気）屬な形容詞，但句尾直接接 です，不用加 な；接名詞時才用 な。じょうず（上手）表示擅長。說髮型可用「かみが ながい」（頭髮長）。',[
 ['ともだちは しんせつです。','tomodachi wa shinsetsu desu','朋友很親切。'],['ともだちは げんきです。','tomodachi wa genki desu','朋友很有精神。'],['ともだちは おもしろいです。','tomodachi wa omoshiroi desu','朋友很有趣。'],['ともだちは やさしいです。','tomodachi wa yasashii desu','朋友很溫柔。'],['ともだちは せが たかいです。','tomodachi wa se ga takai desu','朋友個子高。'],['ともだちは かみが ながいです。','tomodachi wa kami ga nagai desu','朋友頭髮長。'],['ともだちは かみが みじかいです。','tomodachi wa kami ga mijikai desu','朋友頭髮短。'],['ともだちは うたが じょうずです。','tomodachi wa uta ga jouzu desu','朋友擅長唱歌。'],['ともだちは えが じょうずです。','tomodachi wa e ga jouzu desu','朋友擅長畫畫。'],['ともだちは にほんごが じょうずです。','tomodachi wa nihongo ga jouzu desu','朋友日語說得好。']]),
 unit(8,'說出時間','問時間用「いま、なんじですか」（現在幾點？）。數字加 じ（時）表示整點；四點讀 よじ、七點讀 しちじ、九點讀 くじ。はん（半）表示半點。ごぜん（午前）是上午；ごご（午後）是下午。羅馬字跟隨實際讀音，不按漢字逐字猜讀。',[
 ['いま、なんじですか。','ima, nanji desu ka','現在幾點？'],['いちじです。','ichiji desu','一點。'],['にじです。','niji desu','兩點。'],['さんじです。','sanji desu','三點。'],['よじです。','yoji desu','四點。'],['しちじです。','shichiji desu','七點。'],['くじです。','kuji desu','九點。'],['さんじはんです。','sanjihan desu','三點半。'],['ごぜん ろくじです。','gozen rokuji desu','上午六點。'],['ごご はちじです。','gogo hachiji desu','下午八點。']]),
 unit(9,'找旅行物品和地方','問位置可用「名詞＋は どこですか」（…在哪裡？）。ここ 是這裡，そこ 是那裡（靠近對方），あそこ 是那邊（離雙方較遠）。這些是位置詞，和指物品的 これ／それ 不同。常見寫法：駅（えき）、地図（ちず）、切符（きっぷ）、出口（でぐち）、入口（いりぐち）。',[
 ['えきは どこですか。','eki wa doko desu ka','車站在哪裡？'],['ホテルは どこですか。','hoteru wa doko desu ka','飯店在哪裡？'],['トイレは どこですか。','toire wa doko desu ka','洗手間在哪裡？'],['でぐちは どこですか。','deguchi wa doko desu ka','出口在哪裡？'],['いりぐちは どこですか。','iriguchi wa doko desu ka','入口在哪裡？'],['ちずは どこですか。','chizu wa doko desu ka','地圖在哪裡？'],['きっぷは どこですか。','kippu wa doko desu ka','車票在哪裡？'],['パスポートは どこですか。','pasupooto wa doko desu ka','護照在哪裡？'],['えきは ここです。','eki wa koko desu','車站在這裡。'],['ホテルは あそこです。','hoteru wa asoko desu','飯店在那邊（離雙方較遠）。']])
];
export const GUEST_STAGES='nihongo-guest-stages-v1';
export function validStageProgress(value){
 if(!value||Object.keys(value).sort().join(',')!=='completed,version'||value.version!==1||!Number.isInteger(value.completed)||value.completed<0||value.completed>10)throw Error('階段紀錄格式無效');
 return {version:1,completed:value.completed};
}
export function readGuestStages(storage){try{return validStageProgress(JSON.parse(storage.getItem(GUEST_STAGES)));}catch{return {version:1,completed:0};}}
export function completeStageUnit(completed,quiz){
 validStageProgress({version:1,completed});
 const index=quiz?.unitIndex,u=stageUnits[index];
 if(!u||quiz.context!=='stage'||index>completed||quiz.index!==10||quiz.questions.length!==10||quiz.answers.length!==10)throw Error('請依序完成單元十題，並按最後的繼續。');
 for(let i=0;i<10;i++){const q=quiz.questions[i],a=quiz.answers[i];if(q.id!==`stage1-unit${index+1}-q${i+1}`||a.id!==q.id||a.kind!=='stage'||!q.options.includes(a.selected)||a.correct!==(a.selected===q.answer))throw Error('作答尚未確認。');}
 return Math.max(completed,index+1);
}
export const stageCatalog=Array.from({length:8},(_,i)=>({number:i+1,available:i===0}));
export function createStageQuiz(index,random=Math.random){
 const u=stageUnits[index];if(!u)throw Error('單元尚未開放');
 return {context:'stage',unitIndex:index,index:0,answers:[],questions:u.items.map((p,i)=>{
  const reverse=i%2===1,key=reverse?'jp':'meaning';
  const wrong=u.items.filter(x=>x!==p&&x.concept!==p.concept).map(x=>x[key]);
  return {id:`stage1-unit${index+1}-q${i+1}`,kind:'stage',prompt:reverse?'選出符合中文的日語。':'這句日語的中文意思是？',symbol:reverse?p.meaning:p.jp,reading:reverse?'':p.romaji,answer:p[key],optionLanguage:reverse?'ja':'zh',speech:reverse?'':p.jp,explanation:`${p.jp} · ${p.romaji} → ${p.meaning}`,options:shuffle([p[key],...shuffle(wrong,random).slice(0,3)],random)};
 })};
}
