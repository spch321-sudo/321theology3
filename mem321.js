/* 321學神神學（三）· 記在心裡（mem321.js）
   把「讀過」變成「記住」：每課一頁「記憶」分頁（一句帶走、三字訣、一幅畫面、闔上回想、對我說話、今天就做、錄音背誦、講給一個人），
   再加首頁的「記憶練習」複習——到期的卡片隔 1、3、7、21、60 天各回想一次，答得好間隔拉長，忘了就從頭來。這裡不計分、不排名、不算連續天數。
   資料只存在這支手機（S.tmem，跟著本 App 原有的存檔與備份走；錄音存在 IndexedDB 的 rec 倉，鍵名以 mem: 開頭，不會和原有「語音筆記」混在一起）。
   與主程式共用 $、esc、S、save、toast、meta、IDX、CUR、lang、toSC、say、idbPut／idbGet／idbKeys／idbDel、openLesson、rerenderKeepScroll；
   原有的「金句記憶」（S.memory）不動。ES2017。 */
const TM_IV = [1, 3, 7, 21, 60];           /* 第幾次答對之後，隔幾天再複習 */
const TM_MAX = 12;                          /* 一次最多幾張，約三分鐘 */
const TM_REC_MAX = 300;                     /* 單段錄音上限（秒），免得超過聊天室 5MB */
/* ask：[問題, 出處, 答案]——答案是該課「核心經文」裡的和合本原文，逐字取自本 App 的課程資料 */
const TM_BANK = {
  86: { ask:["保羅勞苦盡心竭力，是照著誰在他裡面運用的大能？","西1:29","我也為此勞苦，照著他在我裡面運用的大能盡心竭力。"], cloze:["惟獨敬虔","來生的應許"],
       keys:[["管","操練是恩典的管道，不是功德的階梯","提前4:7-8"],["位","把自己放在能看見祂的位置上","林後3:18"],["常","常在祂裡面，果子是長出來的；離了祂就不能做什麼","約15:4-5"]],
       pic:"一條水管接在水源上：水管本身不是水，卻讓水流進園子；一個人坐在窗邊的位置，抬起頭，讓光照在臉上。" },
  87: { ask:["我們所受的不是什麼心，乃是什麼心，因此呼叫「阿爸！父！」？","羅8:15","你們所受的，不是奴僕的心，仍舊害怕；所受的，乃是兒子的心，因此我們呼叫：「阿爸！父！」"], cloze:["坦然無懼","施恩的寶座"],
       keys:[["子","禱告是兒子向父說話","羅8:15"],["坦","我坦然無懼地來到施恩的寶座前","來4:16"],["歎","我不曉得怎樣禱告時，聖靈親自用說不出來的歎息替我禱告","羅8:26-27"]],
       pic:"一個孩子爬上父親的膝頭開口說話；父親早就知道他要說什麼，仍低下頭，專心聽。" },
  88: { ask:["對神的話，不要單單做什麼，而要做什麼？","雅1:22","只是你們要行道，不要單單聽道，自己欺哄自己。"], cloze:["當食物吃了","歡喜快樂"],
       keys:[["吃","神的話是要吃進去的食物，不是要讀完的進度","耶15:16"],["嚼","默想是咀嚼、是充滿，不是清空","書1:8"],["基","整本聖經指向基督；我查考聖經，是為了到祂那裡去得生命","路24:27"]],
       pic:"一個人坐在桌前，面前不是一疊進度表，而是一塊麵包；他一口一口慢慢咀嚼，嘴裡反覆唸著一句經文。" },
  89: { ask:["天未亮的時候，耶穌起來，到哪裡去、做什麼？","可1:35","次日早晨，天未亮的時候，耶穌起來，到曠野地方去，在那裡禱告。"], cloze:["暗中的父","必然報答你"],
       keys:[["空","禁食與獨處不是交換條件，是騰出空間","太6:16-18"],["暗","賞賜的主詞是父，祂在暗中察看","太6:18"],["餅","我所揀選的禁食，是把餅分給飢餓的人","賽58:6-7"]],
       pic:"天未亮的曠野，一個人獨自坐著；他把省下來的餅包好，預備送給飢餓的人；暗處有一道溫暖的光守著他。" },
  90: { ask:["安息日是為誰設立的？誰是安息日的主？","可2:27-28","又對他們說：安息日是為人設立的，人不是為安息日設立的。所以，人子也是安息日的主。"], cloze:["勞苦擔重擔","得安息"],
       keys:[["歇","神在第七日歇了祂一切的工，安息了","創2:1-3"],["王","我停下來，因為神在作王，而我不是","詩127:1-2"],["輕","祂的軛是容易的，祂的擔子是輕省的","太11:28-30"]],
       pic:"一個人放下肩上的重擔，坐在樹下；天上有一位王坐在寶座上看顧田園，田裡的麥子在風中自己生長。" },
  91: { ask:["兩個人同行，若是跌倒，與孤身跌倒有什麼不同？","傳4:9-10","兩個人總比一個人好，因為二人勞碌同得美好的果效。若是跌倒，這人可以扶起他的同伴；若是孤身跌倒，沒有別人扶起他來，這人就有禍了。"], cloze:["天天彼此相勸","心裡就剛硬了"],
       keys:[["認","彼此認罪，互相代求，使你們可以得醫治","雅5:16"],["勸","趁著還有今日，天天彼此相勸","來3:12-13"],["扶","若是跌倒，同伴可以扶起他","傳4:9-10"]],
       pic:"三個人圍坐在一盞燈下：一個人低頭說出心裡的事，一個人伸手扶住他的肩，另一個人遞上一杯水。" },
  92: { ask:["欺哄聖靈，就是欺哄誰？","徒5:3-4","彼得說：亞拿尼亞！為什麼撒但充滿了你的心，叫你欺哄聖靈，把田地的價銀私自留下幾分呢？田地還沒有賣，不是你自己的嗎？既賣了，價銀不是你作主嗎？你怎麼心裡起這意念呢？你不是欺哄人，是欺哄神了。"], cloze:["另外賜給你們一位保惠師","真理的聖靈"],
       keys:[["位","聖靈是一位，不是一股力量","約14:16-17"],["神","欺哄聖靈就是欺哄神，因為祂是神","徒5:3-4"],["榮","祂來，是為了榮耀基督","約16:13-14"]],
       pic:"一個人聽見身邊有輕輕的說話聲，轉過頭，不是風，是一位同在的朋友；那位朋友的手指向十字架，說：看祂。" },
  93: { ask:["創世記說，神的靈運行在什麼上面？","創1:2","地是空虛混沌，淵面黑暗；神的靈運行在水面上。"], cloze:["用膏膏我","被擄的得釋放"],
       keys:[["同","舊約的靈和住在耶穌身上的靈，是同一位","賽11:2"],["膏","神以聖靈和能力膏拿撒勒人耶穌","徒10:38"],["澆","神要將祂的靈澆灌凡有血氣的","珥2:28-29"]],
       pic:"一條河從舊約的山上流下來，流過耶穌受洗的水面，最後漫過一整片田，每一株草都被澆濕。" },
  94: { ask:["你們的身子是什麼？你們是不是自己的人？","林前6:19-20","豈不知你們的身子就是聖靈的殿嗎？這聖靈是從神而來，住在你們裡頭的；並且你們不是自己的人；因為你們是重價買來的。所以，要在你們的身子上榮耀神。"], cloze:["神的靈住在你們心裡","沒有基督的靈"],
       keys:[["印","信的人受了聖靈為印記","弗1:13-14"],["殿","我的身體是聖靈的殿","林前6:19-20"],["住","信主的那一刻，聖靈就住在我裡面","羅8:9-11"]],
       pic:"一枚印章蓋在一封信上，信封裡亮著一盞不會熄滅的燈；一座小殿的門開著，有人住在裡面。" },
  95: { ask:["一切的靈，不可都信，總要怎樣？","約壹4:1-2","親愛的弟兄啊，一切的靈，你們不可都信，總要試驗那些靈是出於神的不是，因為世上有許多假先知已經出來了。凡靈認耶穌基督是成了肉身來的，就是出於神的；從此你們可以認出神的靈來。"], cloze:["凡事察驗","善美的要持守"],
       keys:[["向","聖靈引導的方向，永遠是榮耀基督","約16:13-14"],["驗","凡事察驗，善美的要持守","帖前5:19-21"],["治","被聖靈引導的第一件事，是治死我的罪、結出祂的果子","羅8:13-14"]],
       pic:"一條路上有三盞路燈，每一盞都指向同一個十字架；路旁有人拿著放大鏡，仔細察看一塊招牌上的字。" },
  96: { ask:["各樣的恩賜，是誰所運行、隨己意分給各人的？","林前12:11","這一切都是這位聖靈所運行、隨己意分給各人的。"], cloze:["各人身上","得益處"],
       keys:[["身","恩賜是為叫身體得益處","林前12:7"],["肢","我們各自作基督身上的肢體","林前12:27-28"],["愛","沒有愛，什麼都算不得；愛是更妙的道","林前13:1-2"]],
       pic:"一副人體圖，手、眼、腳各自亮著不同顏色的光，彼此用線連在一起；中間有一顆心，發出柔和的光。" },
  97: { ask:["你們多結果子，我父就因此得到什麼？","約15:8","你們多結果子，我父就因此得榮耀，你們也就是我的門徒了。"], cloze:["不要醉酒","被聖靈充滿"],
       keys:[["滿","被聖靈充滿是給全教會的命令","弗5:18-21"],["串","九樣果子是一串，不是九項作業","加5:22-23"],["常","枝子的工作只有一件：常在葡萄樹上","約15:4-5"]],
       pic:"一棵葡萄樹，枝子緊緊連在樹幹上；枝上垂著一整串飽滿的果子，陽光從上面照下來。" },
  98: { ask:["你們就是什麼？各自作什麼？","林前12:27","你們就是基督的身子，並且各自作肢體。"], cloze:["我要把我的教會","陰間的權柄"],
       keys:[["建","建造教會的是耶穌，不是我","太16:18"],["石","我是活石，被建造成屬靈的殿","彼前2:4-5"],["體","教會是祂的身體，我是其中的肢體","林前12:12-13"]],
       pic:"一座用活石砌成的房子正在升高，每一塊石頭都有一張人臉；建造的手，是從天上伸下來的。" },
  99: { ask:["保守合一的根據是：身體只有一個，聖靈只有一個，還有什麼？","弗4:3-6","用和平彼此聯絡，竭力保守聖靈所賜合而為一的心。身體只有一個，聖靈只有一個，正如你們蒙召同有一個指望。一主，一信，一洗，一神，就是眾人的父，超乎眾人之上，貫乎眾人之中，也住在眾人之內。"], cloze:["竭力保守","合而為一的心"],
       keys:[["頭","真教會在基督作頭的地方","弗4:15"],["守","合一是聖靈所賜的，我們竭力保守","弗4:3-6"],["抵","合一不等於沉默：保羅為了福音的真理當面抵擋磯法","加2:11"]],
       pic:"一盞盞燈臺排成一圈，中間有一位身穿長袍的人在走動；每一盞都亮著，光連成一圈。" },
  100: { ask:["你們受洗歸入基督的，都是披戴了誰？","加3:26-27","所以你們因信基督耶穌都是神的兒子。你們受洗歸入基督的，都是披戴基督了。"], cloze:["歸入死","新生的樣式"],
       keys:[["入","洗禮是歸入基督的記號","羅6:4"],["信","使人得救的是信靠基督，不是洗禮","彼前3:21"],["新","與基督一同埋葬，也一同復活，活出新生的樣式","西2:12"]],
       pic:"一個人從水裡走上岸，身上披著一件白色的新衣；水面上映出十字架的影子。" },
  101: { ask:["我們所祝福的杯和所擘開的餅，是同領基督的什麼？","林前10:16-17","我們所祝福的杯，豈不是同領基督的血嗎？我們所擘開的餅，豈不是同領基督的身體嗎？我們雖多，仍是一個餅，一個身體，因為我們都是分受這一個餅。"], cloze:["表明主的死","直等到他來"],
       keys:[["記","記念祂為我捨的身體、為我流的血","路22:19-20"],["同","同領一位基督，我們雖多，仍是一個餅","林前10:16-17"],["等","每一次擘餅，是表明主的死，直等到祂來","林前11:26"]],
       pic:"一張長桌上擺著一個餅、一個杯，主人站在桌子的盡頭招手；桌邊的人彼此看著，桌後有一扇還沒打開的筵席大門。" },
  102: { ask:["只有一位是你們的夫子，你們都是什麼？","太23:8","但你們不要受拉比的稱呼，因為只有一位是你們的夫子；你們都是弟兄。"], cloze:["成全聖徒","各盡其職"],
       keys:[["成","職分是為要成全聖徒，各盡其職","弗4:11-12"],["榜","牧者是群羊的榜樣，不是群羊的主人","彼前5:2-3"],["僕","誰願為首，就必作眾人的僕人","可10:42-45"]],
       pic:"一個牧人走在羊群最前面，手裡沒有鞭子，只有一根杖；羊群中間每一隻羊都在自己的位置上，頭頂是同一片天。" },
  103: { ask:["聖靈降臨在你們身上，你們就必得著什麼？","徒1:8","但聖靈降臨在你們身上，你們就必得著能力，並要在耶路撒冷、猶太全地，和撒馬利亞，直到地極，作我的見證。"], cloze:["所有的權柄","使萬民作我的門徒"],
       keys:[["差","教會是被差的，使命的主詞是神","太28:18-20"],["證","我是見證人，講我所看見所聽見的","徒1:8"],["長","惟有神叫他生長","林前3:6-7"]],
       pic:"一個人站在山頂，身後是升起的雲，面前是向四方展開的道路；他手裡舉著一盞燈，要去的不只一個方向。" },
  104: { ask:["那召你們的既是聖潔，你們要怎樣？","彼前1:15-16","那召你們的既是聖潔，你們在一切所行的事上也要聖潔。因為經上記著說：「你們要聖潔，因為我是聖潔的。」"], cloze:["行公義，好憐憫","與你的神同行"],
       keys:[["性","對錯的標準是神的性情","彼前1:15-16"],["先","福音在先，命令在後：祂先把我從為奴之家領出來","出20:2-3"],["愛","愛人的，就完全了律法","羅13:8-10"]],
       pic:"一個剛被領出牢門的人，站在曠野的路口；他身後的門敞開著，面前石版上刻著字，握著他手的，是領他出來的那一位。" },
  105: { ask:["保羅說，凡事都可行，但不都怎樣？","林前10:23-24","凡事都可行，但不都有益處。凡事都可行，但不都造就人。無論何人，不要求自己的益處，乃要求別人的益處。"], cloze:["或吃或喝","為榮耀神而行"],
       keys:[["良","良心不可勉強","羅14:22-23"],["愛","愛是裁判：不要讓自由成了軟弱人的絆腳石","林前8:9"],["榮","凡事為榮耀神而行","林前10:31"]],
       pic:"餐桌兩端坐著兩個人，一個大口吃，一個只喝水；桌子中央有一盞燈，叫兩邊的人都看得見對方的臉。" },
  106: { ask:["婚姻，人人都當怎樣看待？床也不可怎樣？","來13:4","婚姻，人人都當尊重，床也不可污穢；因為苟合行淫的人，神必要審判。"], cloze:["乃是一體的了","神配合的"],
       keys:[["約","婚姻是神配合的盟約，神在中間作見證","瑪2:14,16"],["禮","性是盟約裡的禮物","創2:24-25"],["記","婚姻與獨身，都是指向基督的記號","弗5:31-32"]],
       pic:"一對戒指放在一本打開的聖經上；兩旁各站一人，中間有第三位作見證，那一位的手放在他們的手上。" },
  107: { ask:["地和其中所充滿的，世界和住在其間的，都屬誰？","詩24:1","地和其中所充滿的，世界和住在其間的，都屬耶和華。"], cloze:["不能事奉兩個主","事奉瑪門"],
       keys:[["管","萬物屬神，我不是主人，是管家","詩24:1"],["心","我的財寶在哪裡，我的心也在那裡","太6:19-21,24"],["足","敬虔加上知足的心便是大利","提前6:6-8,10"]],
       pic:"一個人手裡捧著一把鑰匙，不是自己房子的鑰匙，而是別人託付給他的；鑰匙上掛著一張小牌，寫著主人是神。" },
  108: { ask:["所以你們要棄絕謊言，各人與鄰舍說實話，因為什麼？","弗4:25","所以你們要棄絕謊言，各人與鄰舍說實話，因為我們是互相為肢體。"], cloze:["彼此饒恕","神在基督裡饒恕了你們"],
       keys:[["實","棄絕謊言，與鄰舍說實話","弗4:25"],["命","生命是神造的，我不殺人，也不用舌頭殺人","太5:21-22"],["饒","饒恕人，正如神在基督裡饒恕了我","弗4:32"]],
       pic:"桌上擺著三樣東西：一面乾淨的鏡子、一個嬰兒的小手、一把交還給主人的鑰匙；鑰匙上的名字是神。" },
  109: { ask:["兒女要在主裡怎樣對待父母？","弗6:1-3","你們作兒女的，要在主裡聽從父母，這是理所當然的。要孝敬父母，使你得福，在世長壽。這是第一條帶應許的誡命。"], cloze:["當孝敬父母","得以長久"],
       keys:[["敬","敬而不拜：當孝敬父母","出20:12"],["拜","不可跪拜偶像；賜福的是神，不是祖先","出20:3-5"],["孝","孝敬父母是神的吩咐，要用行動來孝","提前5:4,8"]],
       pic:"一個人回到老家，端上一碗熱湯，坐在長輩身邊陪伴；他在牌位前沒有跪下，只是安靜站著，抬頭向上。" },
  110: { ask:["不看顧親屬的人，就是背了什麼？","提前5:8","人若不看顧親屬，就是背了真道，比不信的人還不好，不看顧自己家裡的人，更是如此。"], cloze:["動了慈心","連連與他親嘴"],
       keys:[["序","愛主勝過愛父母不是切割，是次序","路14:26"],["顧","看顧家裡的人是真道的一部分","提前5:8"],["跑","那位在村口跑起來的父親，已經替我丟過臉了","路15:20"]],
       pic:"村口的路上，一位父親提著衣襟快步跑向遠方的身影；遠處的家門口，一桌飯菜擺好，椅子上有人在等。" },
  111: { ask:["愛裡沒有什麼？愛既完全，就把什麼除去？","約壹4:18","愛裡沒有懼怕；愛既完全，就把懼怕除去。因為懼怕裡含著刑罰，懼怕的人在愛裡未得完全。"], cloze:["執政的、掌權的","十字架誇勝"],
       keys:[["勝","基督在十字架上公開誇勝","西2:15"],["髮","我的父數過我的頭髮，沒有一隻麻雀能離開祂","太10:29-31"],["愛","愛裡沒有懼怕","約壹4:18"]],
       pic:"一隻小麻雀停在一個人的肩上，一隻大手輕輕覆在他的頭髮上；他把手裡的平安符放在桌上，轉身面向一位微笑的父。" },
  112: { ask:["保羅對雅典人說，神離我們各人遠不遠？","徒17:27-28","要叫他們尋求神，或者可以揣摩而得，其實他離我們各人不遠；我們生活、動作、存留，都在乎他。就如你們作詩的，有人說：『我們也是他所生的。』"], cloze:["道成了肉身","恩典有真理"],
       keys:[["道","那位不可名的道，成了肉身，住在我們中間","約1:14"],["永","神將永遠安置在世人心裡，祂離我們各人不遠","傳3:11"],["豐","神本性一切的豐盛都居住在基督裡面","西2:8-10"]],
       pic:"一本翻開的古書，書頁上有一個大大的道字；字從紙上站起來，成了一個走向人群的人。" },
  113: { ask:["信主的人不再作什麼？乃是作什麼？","弗2:19","這樣，你們不再作外人和客旅，是與聖徒同國，是神家裡的人了。"], cloze:["各國、各族、各民、各方","站在寶座和羔羊面前"],
       keys:[["萬","不是華人的基督，是萬民的基督","啟7:9-10"],["僕","我甘心作眾人的僕人，向什麼樣的人就作什麼樣的人","林前9:19,22-23"],["準","準則是聖經；聖靈和使徒定意不將別的重擔放在人身上","徒15:28-29"]],
       pic:"一張很長的桌子，從東方一直擺到西方；各種膚色的人穿著各自的衣服坐在兩旁，桌子盡頭是寶座和羔羊的光。" },
  114: { ask:["耶和華在天上立定寶座，祂的權柄統管什麼？","詩103:19","耶和華在天上立定寶座；他的權柄（原文是國）統管萬有。"], cloze:["神的國近了","悔改，信福音"],
       keys:[["王","神國是神在作王","詩103:19"],["來","王已經來了","太12:28"],["入","我不建立神國，我進入它、承受它","太6:33"]],
       pic:"田野中間有一座看不見的寶座，王已經坐在上面；一個人聽見呼聲，轉過身來，跪在田埂上。" },
  115: { ask:["你們這小群，不要懼怕，因為你們的父樂意怎樣？","路12:32","你們這小群，不要懼怕，因為你們的父樂意把國賜給你們。"], cloze:["如今我們還不見萬物都服他","得了尊貴榮耀為冠冕"],
       keys:[["已","王已經來了","路11:20"],["未","萬物還沒有都服祂","來2:8-9"],["候","祂已經坐下了，仍在等候","來10:12-13"]],
       pic:"一片田裡，麥子和稗子長在一起；田邊坐著一位王，手裡拿著鐮刀，還沒有站起來。" },
  116: { ask:["我的國若屬這世界，我的臣僕必要怎樣？","約18:36","我的國不屬這世界；我的國若屬這世界，我的臣僕必要爭戰，使我不至於被交給猶太人。只是我的國不屬這世界。"], cloze:["黑暗的權勢","遷到他愛子的國裡"],
       keys:[["遷","祂把我們遷到祂愛子的國裡","西1:13"],["匙","教會拿的是鑰匙，國是祂的","太16:18-19"],["網","網裡有好有壞，人數不是神國的指標","太13:47-50"]],
       pic:"一個人被一隻大手從黑暗的水裡提起，放進亮著燈的房子；他手裡多了一串鑰匙，鑰匙的主人站在門口。" },
  117: { ask:["凡自高的，必降為什麼？自卑的，必升為什麼？","路14:11","因為，凡自高的，必降為卑；自卑的，必升為高。"], cloze:["自己謙卑","天國裡就是最大的"],
       keys:[["降","往下走的是我，升高是神做的事","路14:11"],["孩","凡自己謙卑像這小孩子的，在天國裡就是最大的","太18:1-4"],["僕","人子來，不是要受人的服事，乃是要服事人","可10:42-45"]],
       pic:"一個孩子站在眾人中間，被一雙大手輕輕舉起；圍著他的大人一個一個蹲下來，變得和他一樣高。" },
  118: { ask:["栽種的算不得什麼，澆灌的也算不得什麼，只在那叫他生長的是誰？","林前3:6-7","我栽種了，亞波羅澆灌了，惟有神叫他生長。可見栽種的，算不得甚麼，澆灌的，也算不得甚麼；只在那叫他生長的神。"], cloze:["建造房屋","看守城池"],
       keys:[["求","願你的國降臨，是向父祈求，不是向人報告","太6:9-10"],["主","建立的主詞是神，從來不是我","撒下7:5,11"],["工","我是與神同工的，不是建造者","林前3:9,11"]],
       pic:"一個工人站在一座還沒蓋好的房子前，手裡拿著磚；房子上方有一位建築師的手，正在安放最大的樑。" },
  119: { ask:["神救眾人的恩典已經顯明出來，教訓我們在今世要怎樣度日？","多2:11-13","因為神救眾人的恩典已經顯明出來，教訓我們除去不敬虔的心和世俗的情慾，在今世自守、公義、敬虔度日，等候所盼望的福，並等候至大的神和我們救主耶穌基督的榮耀顯現。"], cloze:["靈魂的錨","又堅固又牢靠"],
       keys:[["恩","恩典已經顯明，所以我等候榮耀顯現","多2:11-13"],["錨","盼望如同靈魂的錨，又堅固又牢靠","來6:19-20"],["醒","那日子沒有人知道，所以我不推算，我儆醒","太24:36"]],
       pic:"一艘小船在夜裡的海上，船錨穿過黑色的水，繫在天上的一塊岩石上；遠方的海平線，有一線光。" },
  120: { ask:["耶穌對那個求祂記念的人說：今日你要怎樣？","路23:42-43","就說：「耶穌啊，你得國降臨的時候，求你記念我！」耶穌對他說：「我實在告訴你，今日你要同我在樂園裡了。」"], cloze:["情願離世","好得無比"],
       keys:[["敵","死是仇敵，卻已經被勝過","林前15:26"],["同","離開身體，就是與主同住","林後5:6,8"],["望","我可以憂傷，只是不像那些沒有指望的人","帖前4:13-14"]],
       pic:"床邊坐著一家人，窗外的天空亮起來；一隻有釘痕的手從光裡伸出來，握住病床上那個人的手。" },
  121: { ask:["證明這事的說「我必快來」，信徒回應說什麼？","啟22:20","證明這事的說：「是了，我必快來！」阿們！主耶穌啊，我願你來！"], cloze:["為什麼站著望天呢","他還要怎樣來"],
       keys:[["親","祂怎樣去，還要怎樣來：親自、可見、帶著榮耀","徒1:9-11"],["寬","祂還沒來，不是耽延，是寬容","彼後3:8-9"],["忠","在祂來以前，把手上的事做忠心","太24:36,42-44"]],
       pic:"山頭上站著人，抬頭望天，天上有一朵雲；兩位穿白衣的人輕聲提醒他們，不要只是望天，要回到山下的城裡去。" },
  122: { ask:["所種的是必朽壞的，復活的是怎樣的？","林前15:42-44","死人復活也是這樣：所種的是必朽壞的，復活的是不朽壞的；所種的是羞辱的，復活的是榮耀的；所種的是軟弱的，復活的是強壯的；所種的是血氣的身體，復活的是靈性的身體。若有血氣的身體，也必有靈性的身體。"], cloze:["堅固，不可搖動","在主裡面不是徒然的"],
       keys:[["身","我要帶著身體復活","林前15:42-44"],["初","基督是睡了之人初熟的果子","林前15:20,23"],["顯","我們眾人必要在基督臺前顯露出來","林後5:10"]],
       pic:"一片麥田，穗子沉甸甸地低垂；田頭站著一位手有釘痕的人，手裡捧著第一束初熟的麥穗。" },
  123: { ask:["亞伯拉罕說，審判全地的主豈不行什麼？","創18:25","審判全地的主豈不行公義嗎？"], cloze:["斷不喜悅惡人死亡","轉離所行的道而活"],
       keys:[["咒","講地獄最多的那一位，是為我受咒詛的那一位","加3:13"],["喜","祂斷不喜悅惡人死亡，惟喜悅惡人轉離而活","結33:11"],["祕","隱祕的事是屬耶和華的；我不替任何人的結局下判定","申29:29"]],
       pic:"一位父親站在家門外的路口，雙手向遠方張開，呼喚轉回的孩子；他身後的門，燈一直亮著。" },
  124: { ask:["坐寶座的說：我將一切都怎樣了？","啟21:5-7","坐寶座的說：「看哪，我將一切都更新了！」又說：「你要寫上；因這些話是可信的，是真實的。」他又對我說：「都成了！我是阿拉法，我是俄梅戛；我是初，我是終。我要將生命泉的水白白賜給那口渴的人喝。得勝的，必承受這些為業：我要作他的神，他要作我的兒子。"], cloze:["神的帳幕在人間","親自與他們同在"],
       keys:[["下","結局不是我們上去，是祂下來","啟21:1-4"],["新","坐寶座的說，我將一切都更新了","啟21:5-7"],["榮","萬物都服了祂，神在萬物之上，一切榮耀歸給神","林前15:28"]],
       pic:"一座城從天上緩緩降下來，像打扮好的新婦；城門口有一位親手擦去眼淚的神，伸手接住走近的人。" },
  125: { ask:["蛇對女人說，吃了那果子，你們便如神，能知道什麼？","創3:4-6","蛇對女人說：「你們不一定死；因為神知道，你們吃的日子眼睛就明亮了，你們便如神能知道善惡。」於是女人見那棵樹的果子好作食物，也悅人的眼目，且是可喜愛的，能使人有智慧，就摘下果子來吃了，又給她丈夫，她丈夫也吃了。"], cloze:["賜更多的恩典","阻擋驕傲的人"],
       keys:[["王","有己是自己要作王，伸手去抓神的位子","創3:4-6"],["本","那位本有神形像的，沒有強奪，反倒往下走，帶我們回到本位","腓2:5-9"],["恩","神阻擋驕傲的人，賜更多的恩典給謙卑的人","雅4:6-10"]],
       pic:"一個人踮起腳尖，伸手去抓高處的王冠；他腳下有一張空著的小座位，坐上去剛好合身，旁邊有一位蹲下來的人伸手邀他回來。" },
  126: { ask:["凡為我喪掉生命的，必得著什麼？","太16:24-26","於是耶穌對門徒說：「若有人要跟從我，就當捨己，背起他的十字架來跟從我。因為，凡要救自己生命的，必喪掉生命；凡為我喪掉生命的，必得著生命。人若賺得全世界，賠上自己的生命，有甚麼益處呢？人還能拿甚麼換生命呢？"], cloze:["就當捨己","背起他的十字架"],
       keys:[["向","捨己有方向：拒絕站在自己那一邊，改站在基督那一邊","太16:24-26"],["跟","我不再替自己作主，我跟從祂","路9:23-25"],["愛","祂先愛我，為我捨己；我是已經被愛的人","加2:20"]],
       pic:"一條窄路上，一個人背著自己的十字架，走在前面那位的腳印上；他的另一隻手，被前面那位握著，從來沒有放開。" },
  127: { ask:["向罪當看自己是什麼？向神在基督耶穌裡，當看自己是什麼？","羅6:11-13","這樣，你們向罪也當看自己是死的；向神在基督耶穌裡，卻當看自己是活的。所以，不要容罪在你們必死的身上作王，使你們順從身子的私慾。也不要將你們的肢體獻給罪作不義的器具；倒要像從死裡復活的人，將自己獻給神，並將肢體作義的器具獻給神。"], cloze:["舊人和他同釘十字架","不再作罪的奴僕"],
       keys:[["已","舊人已經和基督同釘，是神已經做成的事","羅6:5-7"],["看","向罪當看自己是死的，向神卻當看自己是活的","羅6:11-13"],["麥","一粒麥子落在地裡死了，就結出許多子粒來","約12:24-25"]],
       pic:"一粒麥子落進黑色的泥土裡，土面上有一個小小的十字；旁邊一株嫩芽剛頂開泥土，向光伸展。" },
  128: { ask:["若有人在基督裡，他就是什麼？舊事已過，都變成怎樣？","林後5:17","若有人在基督裡，他就是新造的人，舊事已過，都變成新的了。"], cloze:["穿上新人","真理的仁義和聖潔"],
       keys:[["脫","脫去舊人，穿上新人","弗4:20-24"],["工","我是神的工作，在基督裡造成的，為要行善","弗2:10"],["友","祂不再稱我為僕人，乃稱我為朋友","約15:15"]],
       pic:"一個人脫下一件灰色的舊衣放在地上，從一雙大手裡接過一件白色的新衣；穿上以後，他的臉、聲音和笑容，還是原來的他。" },
  129: { ask:["主和夫子尚且洗你們的腳，你們也當怎樣？","約13:12-15","耶穌洗完了他們的腳，就穿上衣服，又坐下，對他們說：「我向你們所做的，你們明白嗎？你們稱呼我夫子，稱呼我主，你們說的不錯，我本來是。我是你們的主，你們的夫子，尚且洗你們的腳，你們也當彼此洗腳。我給你們作了榜樣，叫你們照著我向你們所做的去做。"], cloze:["服在神大能的手下","必叫你們升高"],
       keys:[["位","謙卑是回到人的本位，把審判的位子還給神","雅4:6,10-12"],["洗","主先洗了我的腳，我也照祂的樣子彼此洗腳","約13:12-15"],["升","升高是祂的事，時候也是祂定的","彼前5:5-7"]],
       pic:"一個人跪在地上，手裡拿著一條毛巾，面前放著一盆水；水中映出的，是那位高高站著卻先彎下腰的主。" },
  130: { ask:["耶穌說，以後祂不再稱你們為僕人，乃稱你們為什麼？","約15:12-15","你們要彼此相愛，像我愛你們一樣；這就是我的命令。人為朋友捨命，人的愛心沒有比這個大的。你們若遵行我所吩咐的，就是我的朋友了。以後我不再稱你們為僕人，因僕人不知道主人所做的事。我乃稱你們為朋友；因我從我父所聽見的，已經都告訴你們了。"], cloze:["新命令","彼此相愛"],
       keys:[["愛","我怎樣被基督愛，就怎樣愛人","約13:34-35"],["和","若是能行，盡力與眾人和睦；有暴力的地方，先求安全","羅12:9-10,16-18"],["伴","兩個人總比一個人好，我和同伴彼此扶持","傳4:9-12"]],
       pic:"兩個人並肩走在一條路上，彼此的手搭在對方肩上；路旁一邊有一扇敞開的門，一邊有一盞亮著的燈，叫人知道哪裡可以安全地停下來。" },
  131: { ask:["弟兄勝過牠，是因為什麼？","啟12:11","弟兄勝過牠，是因羔羊的血和自己所見證的道。他們雖至於死，也不愛惜性命。"], cloze:["本於他，倚靠他，歸於他","願榮耀歸給他"],
       keys:[["血","得勝靠羔羊的血，不靠我的無己","啟12:11"],["王","耶穌本來就是王，我不再與祂爭那個位置","林前15:24-28"],["歸","萬有都是本於祂，一切榮耀歸給神","羅11:36"]],
       pic:"一個人把頭上的冠冕摘下來，放在寶座前的臺階上；寶座前的羔羊站著，周圍所有的人都低下頭，嘴唇上是同一句話。" }
};
const TM_TIPS = [
  ['闔上再想', '讀十遍不如闔上課文想一遍。想不起來也沒關係，「用力想」的那一下，正是記憶在生根。'],
  ['隔幾天再想', '剛讀完的一兩天忘得最快。在快忘未忘的時候拉回來一次，就能記得更久，所以複習要隔 1、3、7、21、60 天。'],
  ['少就是多', '一課只帶走一句金句、三個字。抓得住的，才帶得走。'],
  ['配一幅畫面', '文字加上畫面，記憶就多一個把手。想到那個畫面，經文就跟著回來。'],
  ['連到自己', '問一句「這跟我有甚麼關係」。與自己生命有關的，心會自動留下來。'],
  ['講給一個人', '能講給別人聽，才是真的懂了。講的時候，自己記得最牢。'],
  ['睡前三十秒', '睡前把金句在心裡過一遍，睡著的時候，大腦會替你把它存好。']
];
const tmZh = () => (typeof lang === 'function' ? lang() : 'zh-Hant') !== 'en';
const tmT = s => { try { return (typeof lang === 'function' && lang() === 'zh-Hans' && typeof toSC === 'function') ? toSC(s) : s; } catch (e) { return s; } };
const tmNum = id => parseInt(String(id).replace(/\D/g, ''), 10);

function tmRoot(){ S.tmem = S.tmem || {}; S.tmem.cards = S.tmem.cards || {}; S.tmem.ch = S.tmem.ch || {}; S.tmem.dur = S.tmem.dur || {}; return S.tmem; }
function tmCh(id){ const r = tmRoot(); return r.ch[id] = r.ch[id] || { rec:'', when:'', act:'', on:false }; }
function tmDay(off){ const d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function tmDiff(a, b){ const p = s => { const x = s.split('-'); return Date.UTC(+x[0], +x[1] - 1, +x[2]); }; return Math.round((p(a) - p(b)) / 86400000); }
function tmBank(id){ return TM_BANK[tmNum(id)]; }
function tmMv(id){ const m = meta(id); return m && m.memoryVerse && m.memoryVerse.text ? m.memoryVerse : null; }
function tmRef(id){ return tmMv(id).ref; }
function tmBlank(id){ let t = tmMv(id).text; tmBank(id).cloze.forEach(w => { t = t.replace(w, '\u0001' + w + '\u0002'); }); return t; }
function tmClozeHtml(id, open){
  const ref = tmRef(id), mt = ref.match(/^(.*?)(\d+:.*)$/), bk = mt ? mt[1] : ref, cv = mt ? mt[2] : '';   /* 章節也要記：出處一起挖空 */
  return esc(tmBlank(id)).replace(/\u0001([^\u0002]*)\u0002/g, (m, w) => open ? `<b class="tm-hit">${w}</b>` : `<span class="tm-gap">${'○'.repeat(Math.max(2, w.length))}</span>`)
    + `<span class="tm-ref">${esc(bk)}${cv ? (open ? `<b class="tm-hit">${esc(cv)}</b>` : '<span class="tm-gap">○:○</span>') : ''}</span>`;
}
function tmVerseHtml(id){ return `${esc(tmMv(id).text)}<span class="tm-ref">${esc(tmRef(id))}</span>`; }
function tmAskHtml(id){ const k = tmBank(id).ask; return `<p style="margin:0">「${esc(k[2])}」</p><p class="muted" style="margin:6px 0 0">${esc(k[1])}</p>`; }

/* ---------- 卡片 ---------- */
function tmIds(id){ return ['v', 'r', 'k', 'w', 't'].map(x => id + '.' + x); }
function tmCard(cid){
  const p = cid.split('.'), id = p[0], k = p[1], b = tmBank(id), m = meta(id); if (!b || !m || !tmMv(id)) return null;
  const n = m.number;
  if (k === 'v') return { id, n, tag:'金句', q:`第 ${n} 課的金句怎麼說？連章節一起背出來。`, hint:tmClozeHtml(id, false), a:`<p class="tm-verse">${esc(m.memoryVerse.text)}</p><p class="muted">${esc(tmRef(id))}</p>` };
  if (k === 'r') return { id, n, tag:'章節', q:`「${m.memoryVerse.text}」這句話出自聖經哪一卷、第幾章第幾節？`, a:`<p class="tm-verse">${esc(tmRef(id))}</p>` };
  if (k === 'k') return { id, n, tag:'三字訣', q:`第 ${n} 課的三個字是哪三個？各代表甚麼？`, a:b.keys.map(x => `<p style="margin:8px 0"><b class="tm-key">${x[0]}</b>　${esc(x[1])}<span class="muted">（${esc(x[2])}）</span></p>`).join('') };
  if (k === 'w') return { id, n, tag:'經文回想', q:b.ask[0] + '（第 ' + n + ' 課）', a:tmAskHtml(id) };
  if (k === 't') return { id, n, tag:'這一課的重點', q:`第 ${n} 課問的是：「${m.coreQuestion}」你的回答是甚麼？`, a:`<p>${esc(m.oneLineTruth)}</p>` };
  return null;
}
function tmSync(){ const r = tmRoot(); let ch = 0; Object.keys(r.ch).forEach(id => { if (r.ch[id].on && tmBank(id)) tmIds(id).forEach(c => { if (!r.cards[c]){ r.cards[c] = { lv:0, due:tmDay(1), n:0 }; ch = 1; } }); }); if (ch) save(); }
function tmDue(){ const t = tmDay(), c = tmRoot().cards; return Object.keys(c).filter(x => c[x].due <= t && tmCard(x)); }
function tmNext(){ const c = tmRoot().cards; let d = ''; Object.keys(c).forEach(x => { if (!d || c[x].due < d) d = c[x].due; }); return d; }
function tmOn(id){
  const r = tmRoot(), st = tmCh(id); if (st.on) return;
  tmFlush(); st.on = true; st.onDate = tmDay();
  tmIds(id).forEach(c => { if (!r.cards[c]) r.cards[c] = { lv:0, due:tmDay(1), n:0 }; });
  save(); toast('已加入複習，明天開始'); rerenderKeepScroll();
}
function tmGrade(cid, g){   /* g：2 記得　1 模糊　0 忘了 */
  const c = tmRoot().cards[cid]; if (!c) return;
  c.n = (c.n || 0) + 1; c.last = tmDay();
  if (g === 2){ c.due = tmDay(TM_IV[Math.min(c.lv, TM_IV.length - 1)]); c.lv = Math.min(c.lv + 1, TM_IV.length); }
  else if (g === 1){ c.due = tmDay(1); }
  else { c.lv = 0; c.due = tmDay(1); }
  save();
}

/* ---------- 每課的「記憶」分頁 ---------- */
let TM_TMR = 0;
function tmFlush(){
  const root = $('#tm'); if (!root) return; const st = tmCh(root.getAttribute('data-id'));
  ['rec', 'when', 'act'].forEach(k => { const e = root.querySelector('[data-mf="' + k + '"]'); if (e) st[k] = e.value; });
}
function tmInput(){ clearTimeout(TM_TMR); TM_TMR = setTimeout(() => { tmFlush(); save(); }, 350); }
function tmShow(btn){ const box = btn.parentNode.querySelector('.tm-ans'); if (box){ box.style.display = 'block'; btn.style.display = 'none'; } }
function tmHide(el){ el.classList.toggle('hid'); }   /* 點一下：整段遮住／恢復 */
function tmCloze(id){   /* 遮幾個字 →（看答案）整句顯示 →（再全部遮起來）整句遮住 →（看答案）整句顯示 … */
  const el = $('#tm-cz'); if (!el) return; const open = el.getAttribute('data-open') === '1';
  if (open){ el.setAttribute('data-open', '2'); el.classList.add('hid'); $('#tm-czb').textContent = tmT('看答案'); }
  else { el.setAttribute('data-open', '1'); el.classList.remove('hid'); el.innerHTML = tmClozeHtml(id, true); $('#tm-czb').textContent = tmT('再全部遮起來'); }
}
function tmSay(id){ try { say(tmMv(id).text + '。' + tmRef(id)); } catch (e){} }
function tmShareText(id){
  const m = meta(id), b = tmBank(id), st = tmCh(id), n = m.number;
  let t = `【321學神神學（三）第 ${n} 課　${m.title}】\n「${m.memoryVerse.text}」（${tmRef(id)}）\n三個字：${b.keys.map(x => x[0] + '—' + x[1]).join('；')}\n`;
  if (st.rec.trim()) t += `我的領受：${st.rec.trim()}\n`;
  if (st.when.trim() || st.act.trim()) t += `今天就做：${st.when.trim() || '（時間）'}的時候，我要${st.act.trim() || '（一件事）'}。\n`;
  return tmT(t + '—— 321學神神學（三）');
}
async function tmShare(id){
  tmFlush(); save(); const text = tmShareText(id);
  if (navigator.share){ try { await navigator.share({ text:text }); return; } catch (e){ if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('已複製，貼給你想分享的那一位'); return; } catch (e){}
  prompt(tmT('請複製下面的內容'), text);
}
/* 💬 傳到小家聊天室：文字（金句、三字訣、領受、今天就做）＋最近三段錄音 */
async function tmChat(id){
  tmFlush(); save();
  if (typeof CH321 === 'undefined'){ toast('聊天室功能還沒載入，請重新整理後再試'); return; }
  const m = meta(id), voices = [];
  try {
    const ks = (await tmRecKeys(id)).slice(0, 3).reverse();
    for (let i = 0; i < ks.length; i++){
      const b = await idbGet('rec', ks[i]); if (!b) continue;
      voices.push({ label:tmT('錄音' + (i + 1)), blob:b, type:b.type || 'audio/webm', dur:tmRoot().dur[ks[i]] || 0 });
    }
  } catch (e){}
  CH321.open({ label:tmT('學神神學（三）第' + m.number + '課'), text:tmShareText(id), voices:voices, nick:'',
    onSent: () => { tmCh(id).sharedAt = tmDay(); save(); } });
}

/* ---------- 錄音（背金句、講這一課） ---------- */
let TM_REC = null, TM_RECT = 0;
async function tmRecKeys(id){ return (await idbKeys('rec')).filter(k => String(k).indexOf('mem:' + id + '|') === 0).sort().reverse(); }
async function tmRecPaint(id){
  const host = $('#tm-rec'); if (!host || host.getAttribute('data-id') !== id) return;
  let h = '';
  if (TM_REC && TM_REC.id === id) h += `<div class="rec"><span class="recdot"></span><span class="rt" id="tm-clock">0 秒</span><button class="btn pri" onclick="tmRecStop()">停止並存檔</button></div>`;
  else h += `<div class="btnrow" style="margin:0 0 10px"><button class="btn pri" onclick="tmRecStart('${id}')">開始錄音</button></div>`;
  let ks = []; try { ks = await tmRecKeys(id); } catch (e){}
  h += ks.map(k => {
    const d = new Date(+String(k).split('|')[1]), du = tmRoot().dur[k];
    return `<div class="rec"><span class="rt">${d.getMonth() + 1}/${d.getDate()}　${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}${du ? '　' + du + ' 秒' : ''}</span>
      <button class="btn" onclick="tmRecPlay(${esc(JSON.stringify(k))},this)">播放</button><button class="btn" onclick="tmRecDel(${esc(JSON.stringify(k))},'${id}')">刪除</button></div>`;
  }).join('');
  host.innerHTML = h; try { if (typeof paintLang === 'function') paintLang(host); } catch (e){}
}
async function tmRecStart(id){
  if (TM_REC) return;
  try { if (typeof REC !== 'undefined' && REC){ toast('另一段錄音還在進行，請先停止'); return; } } catch (e){}
  if (!navigator.mediaDevices || !window.MediaRecorder){ toast('這台裝置或瀏覽器不支援錄音'); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
    const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
    const mr = new MediaRecorder(stream, mime ? { mimeType:mime, audioBitsPerSecond:32000 } : { audioBitsPerSecond:32000 });
    const parts = [], t0 = Date.now();
    mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop()); clearInterval(TM_RECT); TM_REC = null;
      const blob = new Blob(parts, { type:mime || 'audio/webm' }), dur = Math.max(1, Math.round((Date.now() - t0) / 1000));
      if (!blob.size){ toast('沒有錄到聲音'); tmRecPaint(id); return; }
      const k = 'mem:' + id + '|' + Date.now();
      try { await idbPut('rec', k, blob); tmRoot().dur[k] = dur; save(); toast('錄音已存'); } catch (e){ toast('錄音存不進去，請確認手機還有空間'); }
      tmRecPaint(id);
    };
    mr.start(); TM_REC = { mr:mr, id:id, t0:t0 }; tmRecPaint(id);
    TM_RECT = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000), e = $('#tm-clock'); if (e) e.textContent = tmT(s + ' 秒'); if (s >= TM_REC_MAX){ toast('已錄滿五分鐘，自動存檔'); tmRecStop(); } }, 500);
  } catch (e){ toast('無法使用麥克風，請確認已允許錄音權限'); }
}
function tmRecStop(){ if (TM_REC) try { TM_REC.mr.stop(); } catch (e){} }
async function tmRecPlay(k, btn){
  const b = await idbGet('rec', k); if (!b) return;
  const wrap = btn.parentNode; if (wrap.querySelector('audio')) return;
  const a = document.createElement('audio'); a.controls = true; a.src = URL.createObjectURL(b);
  wrap.style.flexWrap = 'wrap'; wrap.appendChild(a); try { a.play(); } catch (e){}
}
async function tmRecDel(k, id){
  if (!confirm(tmT('刪除這段錄音？刪了就找不回來。'))) return;
  await idbDel('rec', k); delete tmRoot().dur[k]; save(); tmRecPaint(id); toast('已刪除');
}

/* ---------- 記憶分頁本體（由 renderLesson 掛進來） ---------- */
function tmCell(L){
  const id = L.id;
  if (!tmZh()) return `<div class="card tm-c"><p style="margin:0">The Memory tab is available in Traditional and Simplified Chinese for now. Choose a Chinese language in Settings to use it.</p></div>`;
  const b = tmBank(id), m = meta(id);
  if (!b || !m || !m.memoryVerse) return `<div class="card tm-c"><p class="muted" style="margin:0">這一課的記憶練習還沒有準備好。</p></div>`;
  const st = tmCh(id), dec = (L.declarations && L.declarations[0]) || '', truth = m.oneLineTruth || '', q0 = m.coreQuestion || '';
  const ask = (q, a) => `<div class="tm-q"><p><b>${q}</b></p><button class="btn" onclick="tmShow(this)">想好了，看答案</button><div class="tm-ans tm-tap" onclick="tmHide(this)">${a}</div></div>`;
  let h = `<div id="tm" data-id="${id}">`;
  h += `<div class="card tm-c"><p class="eyebrow">一　一句帶走</p>
    <p class="tm-verse tm-tap" onclick="tmHide(this)">${tmVerseHtml(id)}</p>
    <p class="muted" style="margin:4px 0 12px">點一下，金句和章節就一起遮住，試著連章節背出來；再點一下恢復。</p>
    <p class="muted" style="margin:0 0 6px">遮住幾個字和章節，先在心裡補上，再看答案：</p>
    <p class="tm-verse tm-tap" id="tm-cz" data-open="0" onclick="tmCloze('${id}')">${tmClozeHtml(id, false)}</p>
    <div class="btnrow"><button class="btn" id="tm-czb" onclick="tmCloze('${id}')">看答案</button><button class="btn" onclick="tmSay('${id}')">🔊 聽金句</button></div></div>`;
  h += `<div class="card tm-c"><p class="eyebrow">二　三字訣</p><p class="tm-keys">${b.keys.map(x => `<b class="tm-key">${x[0]}</b>`).join('<span class="muted">、</span>')}</p>
    <p class="muted" style="margin:0 0 4px">先想每個字代表甚麼，再點開。點答案可以再遮住。</p>
    ${b.keys.map(x => `<div class="tm-q" style="margin-top:8px"><button class="btn" onclick="tmShow(this)"><b>${x[0]}</b>　是甚麼？</button><div class="tm-ans tm-tap" onclick="tmHide(this)"><b class="tm-key">${x[0]}</b>　${esc(x[1])}<span class="muted">（${esc(x[2])}）</span></div></div>`).join('')}</div>`;
  h += `<div class="card tm-c"><p class="eyebrow">三　一幅畫面</p><p style="margin:0">${esc(b.pic)}</p><p class="muted" style="margin:10px 0 0">閉上眼睛，把這幅畫面在心裡看一遍。</p></div>`;
  h += `<div class="card tm-c"><p class="eyebrow">四　闔上回想</p><p class="muted" style="margin:0 0 4px">不翻課文，先說出來（說出聲音更好），再看答案。想不起來也沒關係。</p>
    <p class="muted" style="margin:0 0 4px">看過答案後，點一下答案就遮住，默想、說出來；再點一下，對照自己說的對不對。</p>
    ${ask('1　' + esc(b.ask[0]), tmAskHtml(id))}
    ${ask('2　這一課問的是：「' + esc(q0) + '」用自己的話回答。', esc(truth))}
    ${dec ? ask('3　這一課的第一句宣告是甚麼？', esc(dec)) : ''}</div>`;
  h += `<div class="card tm-c"><p class="eyebrow">五　對我說話</p><p class="muted" style="margin:0 0 8px">這一課，神對我說了甚麼？寫一句就好。</p>
    <textarea class="tm-in" rows="3" data-mf="rec" oninput="tmInput()" placeholder="這一課，我最大的領受是……">${esc(st.rec)}</textarea></div>`;
  h += `<div class="card tm-c"><p class="eyebrow">六　今天就做</p><p class="muted" style="margin:0 0 8px">講好時間和地方，就容易做到。</p>
    <p style="margin:0 0 6px">今天</p><input type="text" class="tm-in" data-mf="when" oninput="tmInput()" placeholder="例如：晚飯後、開會前" value="${esc(st.when)}">
    <p style="margin:10px 0 6px">的時候，我要</p><input type="text" class="tm-in" data-mf="act" oninput="tmInput()" placeholder="例如：向家人說一句感謝" value="${esc(st.act)}"></div>`;
  h += `<div class="card tm-c"><p class="eyebrow">七　錄下來</p><p class="muted" style="margin:0 0 10px">把金句背一遍，或用自己的話把這一課講一遍。錄音只存在這支手機（單段最長五分鐘）。</p>
    <div id="tm-rec" data-id="${id}"></div></div>`;
  h += `<div class="card tm-c"><p class="eyebrow">八　講給一個人</p><p class="muted" style="margin:0 0 10px">把金句、三個字和你的領受，傳給你要講給他聽的那一位，或傳到小家聊天室（有錄音會一起傳）。講過一次，自己記得最牢。</p>
    <div class="btnrow"><button class="btn" onclick="tmShare('${id}')">分享這一課</button><button class="btn pri" onclick="tmChat('${id}')">💬 傳到小家聊天室</button></div></div>`;
  h += `<div class="card tm-c tm-go"><p class="eyebrow">九　隔幾天再想一次</p>`
    + (st.on ? `<p style="margin:0 0 10px">✓ 這一課已加入複習。到期的卡片會出現在「今日」頁的「記憶練習」。</p><button class="btn" onclick="route('today')">回今日</button>`
             : `<p style="margin:0 0 10px">把這一課加入記憶練習：明天、第 3 天、第 7 天、第 21 天、兩個月後，各回想一次，每次約三分鐘。這和「金句記憶」是分開的：這裡多練三字訣、經文回想和這一課的重點。</p><button class="btn pri" onclick="tmOn('${id}')">加入記憶練習</button>`)
    + `<p class="muted" style="margin:12px 0 0">睡前三十秒：今晚睡前，把金句在心裡過一遍。</p></div>`;
  h += `<details class="card tm-c"><summary><b>為甚麼這樣記得住？七個要訣</b></summary>${TM_TIPS.map((t, i) => `<p style="margin:10px 0 0"><b>${i + 1}　${t[0]}</b><br><span class="muted">${t[1]}</span></p>`).join('')}
    <p class="muted" style="margin:12px 0 0">方法只是鬆土澆水，叫真理生根結果的是聖靈。「我將你的話藏在心裡，免得我得罪你。」（詩篇 119:11）</p></details>`;
  setTimeout(() => tmRecPaint(id), 0);
  return h + '</div>';
}
/* 其他版本結尾的提示卡：讀完先別走，去記憶分頁 */
function tmTeaser(L){
  if (!tmZh() || !tmBank(L.id) || !tmMv(L.id)) return '';
  return `<div class="card tm-c" style="margin-top:6px"><p class="eyebrow">記在心裡</p>
    <p style="margin:0 0 12px">三個字：${tmBank(L.id).keys.map(x => `<b class="tm-key">${x[0]}</b>`).join('、')}</p>
    <button class="btn pri" onclick="setDepth('mem')">做這一課的記憶練習</button>
    <p class="muted" style="margin:10px 0 0">讀完先別走：闔上課文想一遍，比再讀一遍記得更久。</p></div>`;
}
/* 「今日」頁的記憶練習 */
function tmHome(){
  if (!tmZh() || typeof IDX === 'undefined' || !IDX) return '';
  tmSync(); const r = tmRoot(), total = Object.keys(r.cards).length;
  if (!total){
    const id = (S.last && IDX.lessons.some(x => x.id === S.last)) ? S.last : IDX.lessons[0].id, n = meta(id).number;
    return `<div class="card tm-c tm-home"><p class="eyebrow">記憶練習</p><p style="margin:0 0 10px">讀過容易忘。讀完一課，到那一課的「記憶」分頁做一次練習，再加入複習，真理就一步步存在心裡。</p><button class="btn" onclick="openLesson('${id}','mem')">看第 ${n} 課的記憶練習</button></div>`;
  }
  const due = tmDue().length;
  if (due) return `<div class="card tm-c tm-home"><p class="eyebrow">記憶練習</p><p style="margin:0 0 10px">今天有 <b class="tm-key">${Math.min(due, TM_MAX)}</b> 張卡片到期，約三分鐘。</p><button class="btn pri" onclick="tmOpen()">開始複習</button></div>`;
  const nx = tmNext(), dd = nx ? tmDiff(nx, tmDay()) : 0, today = r.doneDay === tmDay();
  return `<div class="card tm-c tm-home"><p class="eyebrow">記憶練習</p><p style="margin:0">${today ? '✓ 今天的複習做完了。' : '今天沒有到期的卡片。'}${nx ? `下一次：${dd <= 1 ? '明天' : dd + ' 天後'}。` : ''}</p></div>`;
}

/* ---------- 複習畫面（蓋在最上層） ---------- */
let TM_Q = [], TM_I = 0, TM_AGAIN = {};
function tmOv(){ return $('#tm-ov'); }
function tmPaint(){ const ov = tmOv(); if (ov) try { if (typeof paintLang === 'function') paintLang(ov); } catch (e){} }
function tmOpen(){
  const q = tmDue(); if (!q.length){ toast('今天沒有到期的卡片'); return; }
  for (let i = q.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); const t = q[i]; q[i] = q[j]; q[j] = t; }   /* 不同課混著複習 */
  TM_Q = q.slice(0, TM_MAX); TM_I = 0; TM_AGAIN = {};
  let ov = tmOv(); if (!ov){ ov = document.createElement('div'); ov.id = 'tm-ov'; document.body.appendChild(ov); }
  document.documentElement.style.overflow = 'hidden'; tmDraw();
}
function tmClose(){ const ov = tmOv(); if (ov) ov.remove(); document.documentElement.style.overflow = ''; try { if (CUR.lesson) rerenderKeepScroll(); else if (CUR.tab === 'today') route('today'); } catch (e){} }
function tmDraw(){
  const ov = tmOv(); if (!ov) return;
  if (TM_I >= TM_Q.length) return tmFinish();
  const cid = TM_Q[TM_I], c = tmCard(cid);
  if (!c){ TM_I++; return tmDraw(); }
  ov.innerHTML = `<div class="tm-top"><span>記憶練習　${TM_I + 1} / ${TM_Q.length}</span><button class="btn" onclick="tmClose()">關閉</button></div>
    <div class="tm-body"><p class="eyebrow">第 ${c.n} 課 · ${c.tag}</p><p class="tm-ques">${esc(c.q)}</p>`
    + (c.hint ? `<p class="tm-verse" style="opacity:.75">${c.hint}</p>` : '')
    + `<p class="muted">先在心裡（或開口）回答，再看答案。</p><button class="btn pri tm-wide" id="tm-sb" onclick="tmReveal()">看答案</button>
      <div class="tm-ans" id="tm-a">${c.a}<p style="margin:16px 0 8px"><b>你記得多少？</b></p>
      <div class="tm-gr"><button class="btn" onclick="tmAns(0)">忘了</button><button class="btn" onclick="tmAns(1)">模糊</button><button class="btn pri" onclick="tmAns(2)">記得</button></div></div></div>`;
  ov.scrollTop = 0; tmPaint();
}
function tmReveal(){ $('#tm-a').style.display = 'block'; $('#tm-sb').style.display = 'none'; }
function tmAns(g){
  const cid = TM_Q[TM_I];
  if (!TM_AGAIN[cid]){ tmGrade(cid, g); if (g === 0){ TM_AGAIN[cid] = 1; TM_Q.push(cid); } }   /* 忘了的，這一輪最後再看一次（不重複計分） */
  TM_I++; tmDraw();
}
function tmFinish(){
  const r = tmRoot(), t = tmDay(); r.doneDay = t; save();
  const nx = tmNext(), dd = nx ? tmDiff(nx, t) : 0, left = tmDue().length;
  tmOv().innerHTML = `<div class="tm-top"><span>記憶練習</span><button class="btn" onclick="tmClose()">關閉</button></div>
    <div class="tm-body" style="text-align:center"><p style="font-size:2em;margin:26px 0 6px">✓</p><p class="tm-ques">今天的複習做完了</p>
    <p class="muted">${left ? `還有 ${left} 張到期，可以明天再做。` : (nx ? `下一次複習：${dd <= 1 ? '明天' : dd + ' 天後'}。` : '')}</p>
    <p class="muted">不急。這裡不計分，也不算連續天數；神看的是方向，不是紀錄。</p>
    <p class="muted" style="margin:22px 0">「我將你的話藏在心裡，免得我得罪你。」（詩篇 119:11）</p>
    <button class="btn pri tm-wide" onclick="tmClose()">完成</button></div>`;
  tmPaint();
}

(function(){
  try { if (typeof EN === 'object' && !EN['記憶']) EN['記憶'] = 'Memory'; } catch (e){}
  try { if (typeof DEPTHS !== 'undefined' && !DEPTHS.some(d => d[0] === 'mem')) DEPTHS.push(['mem', '記憶', '金句、三字訣、畫面、闔上回想與錄音。']); } catch (e){}
  const st = document.createElement('style'); st.id = 'tm321-css';
  st.textContent = `.tm-c{margin-top:14px;line-height:1.75}.tm-c .eyebrow{margin:0 0 8px}
.tm-verse{font-family:var(--serif);font-size:1.05em;line-height:1.7;font-weight:700;margin:0}.tm-tap{cursor:pointer;border-radius:8px;-webkit-tap-highlight-color:transparent}
.tm-tap.hid{color:transparent;background:repeating-linear-gradient(135deg,var(--line) 0 8px,var(--bg) 8px 16px);user-select:none}
.tm-ref{display:block;font-size:.78em;font-weight:400;color:var(--ink3);margin-top:2px}.tm-tap.hid *{color:transparent!important;text-decoration-color:transparent!important}
.tm-gap{letter-spacing:1px;color:var(--p3)}.tm-hit{color:var(--accent);text-decoration:underline}
.tm-keys{font-size:1.5em;margin:0 0 6px}.tm-key{color:var(--accent);font-size:1.1em}
.tm-q{margin-top:12px}.tm-q p{margin:0 0 8px}.tm-ans{display:none;margin-top:10px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg)}
.tm-in{width:100%;box-sizing:border-box;font:inherit;font-size:.85em;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.tm-home{border-left:5px solid var(--p3)}.tm-go{border-left:5px solid var(--accent)}
details.tm-c summary{cursor:pointer}
#tm-ov{position:fixed;inset:0;z-index:9000;background:var(--bg);color:var(--ink);overflow:auto;-webkit-overflow-scrolling:touch;font-size:var(--fs);line-height:1.75}
.tm-top{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;background:var(--bg);border-bottom:1px solid var(--line);font-weight:700;font-size:.8em}
.tm-body{max-width:640px;margin:0 auto;padding:18px 16px calc(40px + env(safe-area-inset-bottom))}.tm-ques{font-family:var(--serif);font-size:1.1em;font-weight:700;line-height:1.6;margin:6px 0 16px}
.tm-wide{display:block;width:100%;margin-top:16px;text-align:center}.tm-gr{display:flex;gap:10px}.tm-gr .btn{flex:1 1 0;padding:14px 6px;text-align:center}
.depth{flex-wrap:wrap}.depth button{flex:1 0 auto;white-space:nowrap;padding:11px 8px}`;
  document.head.appendChild(st);
  /* 本檔比主程式晚載入：「今日」頁已經畫過一次，補畫一次讓「記憶練習」出現 */
  try { if (typeof CUR !== 'undefined' && CUR.tab === 'today' && !CUR.lesson && typeof IDX !== 'undefined' && IDX && typeof vToday === 'function') vToday(); } catch (e){}
})();
