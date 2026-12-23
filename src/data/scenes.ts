import type { Level } from '../lib/types'

/** [YouTube id, scene title, level, setup in Persian, key expression, its meaning, grammar or usage tip, our own example] */
type Row = [id: string, title: string, level: Level, about: string, en: string, fa: string, tip: string, ex: string]

export interface Film { name: string; fa: string; year: number; anim?: boolean; accent?: 'uk'; rows: Row[] }

// Only facts, our own notes and links live here. The video is played by YouTube's own player and its dialogue is
// written out on the learner's device: this repository is public, so neither may be committed.
export const FILMS: Film[] = [
  { name: 'Shrek', fa: 'شرک', year: 2001, anim: true, rows: [
    ['aQqAUXKn7t4', 'Kill the Ogre', 'B1', 'شرک و خر به قصر لرد فارکواد می‌رسند و وسط یک مسابقه گیر می‌افتند.', 'get rid of', 'از شر چیزی خلاص شدن', 'بعد از of اسم یا فعل ing‌دار می‌آید.', 'I need to get rid of these old books.'],
    ['UvSGGd3ewFI', 'Rescuing Princess Fiona', 'B1', 'شرک فیونا را پیدا می‌کند، ولی نجاتش اصلاً شبیه قصه‌ها نیست.', 'be supposed to', 'قرار بودن، باید', 'برای انتظاری که شاید برآورده نشود: was supposed to یعنی قرار بود ولی نشد.', "You were supposed to call me."],
  ] },
  { name: 'Shrek 2', fa: 'شرک ۲', year: 2004, anim: true, rows: [
    ['FFnyDGETjzA', 'The Potions Factory', 'B1', 'شرک و دوستانش دنبال معجون به کارخانهٔ مادرخوانده می‌روند.', 'side effect', 'عارضهٔ جانبی', 'معمولاً جمع می‌آید و با have یا cause: It has side effects.', 'Drowsiness is a common side effect of this medicine.'],
    ['sOBIrjgDZr4', 'Happy Endings', 'B1', 'فیونا و شرک باید تصمیم بگیرند چه شکلی بمانند.', 'happily ever after', 'تا آخر عمر به خوشی', 'عبارت ثابت پایان قصه‌هاست و معمولاً با live می‌آید.', 'They got married and lived happily ever after.'],
  ] },
  { name: 'Shrek Forever After', fa: 'شرک برای همیشه', year: 2010, anim: true, rows: [
    ['6I5B0jyLBUg', 'Do the Roar', 'B1', 'جشن تولد بچه‌ها است و همه از شرک خسته می‌خواهند نعره بزند.', "I've had enough", 'دیگر بسم است', 'حال کامل، چون نتیجه‌اش همین الان است.', "I've had enough of this noise."],
    ['uuNy1Ibdk_Y', 'The Old Shrek', 'A2', 'شرک یک روز به زندگی قدیمی و ترسناکش برمی‌گردد.', 'used to', 'قبلاً عادت داشتن', 'بعدش فعل ساده می‌آید. با be used to (عادت داشتن به) اشتباهش نکن.', 'I used to live near the sea.'],
    ['0osA8jKKotc', 'Happily Ever After... Again', 'A2', 'پایان ماجرا و قدر داشته‌ها را دانستن.', 'take for granted', 'قدر چیزی را ندانستن، بدیهی گرفتن', 'مفعول وسط می‌آید: take someone for granted.', "Don't take your health for granted."],
  ] },
  { name: 'Madagascar', fa: 'ماداگاسکار', year: 2005, anim: true, rows: [
    ['wV7vM4-FzJM', 'Shipped to Africa', 'B1', 'حیوان‌های باغ‌وحش در جعبه بیدار می‌شوند و نمی‌دانند کجا هستند.', 'calm down', 'آرام شدن', 'فعل دوقسمتی؛ مفعول می‌تواند وسط بیاید: calm him down.', 'Calm down and tell me what happened.'],
    ['YoIcmX40-_s', 'On the Beach', 'A2', 'دوست‌ها دوباره همدیگر را در ساحل پیدا می‌کنند.', 'where on earth', 'آخر کجا', 'on earth بعد از کلمهٔ پرسشی، تعجب را زیاد می‌کند.', 'Where on earth have you been?'],
    ['kPE7ZCGjw4o', 'Caught in Grand Central Station', 'A2', 'حیوان‌های فراری باغ‌وحش در ایستگاه قطار نیویورک گیر می‌افتند.', 'get caught', 'گیر افتادن، لو رفتن', 'مجهول خودمانی: get به‌جای be با شکل سوم فعل.', 'He got caught using his phone in class.'],
    ['CyJglP6k8lE', 'Penguins to the Rescue', 'A2', 'پنگوئن‌ها برای کمک سر می‌رسند.', 'come to the rescue', 'به داد کسی رسیدن', 'to the rescue عبارت ثابت است و the حذف نمی‌شود.', 'My sister came to the rescue when I lost my keys.'],
    ['U1_VGnnMle8', 'A Spitting Toast to Alex', 'B1', 'مهمانی آخر و نوشیدن به سلامتی الکس.', 'make a toast', 'به سلامتی کسی نوشیدن', 'با to می‌آید: a toast to someone.', "I'd like to make a toast to my parents."],
  ] },
  { name: 'Kung Fu Panda', fa: 'پاندای کونگ‌فوکار', year: 2008, anim: true, rows: [
    ['ihKHvNOTcwk', 'The Dragon Warrior Trials', 'B1', 'پو می‌خواهد مراسم انتخاب جنگجوی اژدها را ببیند، ولی در بسته است.', 'miss out on', 'از دست دادن یک فرصت', 'miss یعنی نرسیدن، miss out on یعنی از چیزی خوب بی‌نصیب ماندن.', "I don't want to miss out on this chance."],
    ['rHvCQEr_ETk', 'The True Secret Ingredient', 'B1', 'پو در مبارزهٔ آخر می‌فهمد راز اصلی چیست.', 'secret ingredient', 'مادهٔ مخفی، راز کار', 'ingredient قابل شمارش است: What are the ingredients?', 'Patience is the secret ingredient of learning.'],
  ] },
  { name: 'Kung Fu Panda 3', fa: 'پاندای کونگ‌فوکار ۳', year: 2016, anim: true, rows: [
    ['DVQQY4-us8k', 'The New Master', 'B1', 'پو باید معلم شود و اصلاً آماده نیست.', 'be good at', 'در کاری خوب بودن', 'بعد از at فعل ing می‌گیرد: good at teaching.', "She's good at explaining things."],
    ['gRP3sdjszlQ', 'Panda Training', 'B1', 'پو به پانداها یاد می‌دهد با همان چیزی که هستند بجنگند.', 'be yourself', 'خودت باش', 'امری با be: Be patient. Be yourself.', "Just be yourself in the interview."],
  ] },
  { name: 'How to Train Your Dragon', fa: 'مربی اژدها', year: 2010, anim: true, rows: [
    ['c95YKkIbTGg', 'Freeing the Night Fury', 'B1', 'هیکاپ اژدهایی را که خودش زده پیدا می‌کند و نمی‌تواند بکشدش.', "can't bring myself to", 'دلم نمی‌آید که', 'بعد از to فعل ساده می‌آید.', "I can't bring myself to throw it away."],
    ['yHjejU3HvRE', 'Training Tips', 'A2', 'هیکاپ چیزهایی را که از بی‌دندون یاد گرفته در کلاس به کار می‌برد.', 'figure out', 'سر درآوردن، فهمیدن', 'جداشدنی است: figure it out، نه figure out it.', 'I finally figured out how it works.'],
    ['T5KjTcbQVMs', 'We Have Dragons', 'B1', 'هیکاپ دهکده‌اش را معرفی می‌کند، حالا که همه چیز عوض شده.', 'the only problem is', 'تنها مشکل این است که', 'بعدش یک جملهٔ کامل می‌آید؛ that را می‌شود حذف کرد.', 'The only problem is I have no time.'],
  ] },
  { name: 'How to Train Your Dragon 2', fa: 'مربی اژدها ۲', year: 2014, anim: true, rows: [
    ['awuqJuO5WOc', 'A Mother Never Forgets', 'B1', 'هیکاپ بعد از سال‌ها با مادرش روبه‌رو می‌شود.', 'grow up', 'بزرگ شدن', 'برای آدم‌هاست. برای بزرگ شدن چیزها بگو get bigger یا grow.', 'I grew up in a small town.'],
  ] },
  { name: 'Despicable Me', fa: 'من نفرت‌انگیز', year: 2010, anim: true, rows: [
    ['3PoAE4OjOPs', 'Does This Count As Annoying?', 'A2', 'دخترها در ماشین با سؤال‌هایشان گرو را کلافه می‌کنند.', 'count as', 'به حساب آمدن', 'بعد از as اسم، صفت یا فعل ing می‌آید.', 'Does walking count as exercise?'],
    ['2t8nPKF9khQ', "You Don't Want the Box of Shame", 'A2', 'خانم هتی بچه‌ها را با جعبهٔ شرم تهدید می‌کند.', "you don't want to", 'بهتر است این کار را نکنی', 'در گفتار معنی هشدار هم می‌دهد، نه فقط «نمی‌خواهی».', "You don't want to be late on the first day."],
    ['b6be1HlaqLo', "It's So Fluffy!", 'A2', 'اگنس در شهربازی عاشق عروسک تک‌شاخ می‌شود.', "it's so + adjective", 'خیلی … است', 'so قبل از صفت تنها می‌آید. اگر اسم هم داری بگو such: such a fluffy toy.', "It's so cute!"],
  ] },
  { name: 'Despicable Me 2', fa: 'من نفرت‌انگیز ۲', year: 2013, anim: true, rows: [
    ['7M_XnhnmTro', 'Fairy Gru', 'A2', 'گرو برای تولد اگنس لباس پری می‌پوشد.', 'show up', 'سر و کله پیدا شدن، آمدن', 'در گفتار به‌جای come یا arrive زیاد به کار می‌رود.', "He didn't show up for class."],
    ['AkH5IIHstTs', "Gru's Bad Date", 'B1', 'قرار شام گرو افتضاح پیش می‌رود.', 'go on a date', 'سر قرار رفتن', 'با with می‌آید: go on a date with someone.', 'They went on a date last night.'],
    ['jKV_Qtsddqc', "Margo's Date", 'B1', 'مارگو با پسری آشنا شده و گرو خیلی نگران است.', 'hang out with', 'با کسی وقت گذراندن', 'غیررسمی است. گذشته‌اش hung out است.', 'I hung out with my friends on Friday.'],
    ['t3Rrwn87Taw', 'Goodnight Girls', 'A2', 'گرو دخترها را می‌خواباند.', 'go to sleep', 'خوابیدن', 'go to sleep شروع خواب است؛ sleep خودِ خوابیدن.', "Go to sleep, it's late."],
  ] },
  { name: 'Megamind', fa: 'مگامایند', year: 2010, anim: true, rows: [
    ['zeGRvFbWbz8', 'Baby Megamind', 'B1', 'مگامایند داستان کودکی و رقابتش با مترومن را تعریف می‌کند.', 'end up', 'آخرش به جایی یا حالتی رسیدن', 'بعدش ing یا مکان می‌آید: end up working, end up in jail.', 'We got lost and ended up in another city.'],
    ['svwcgrDZVPw', 'Copper Drains My Powers!', 'B1', 'مترومن در دام می‌افتد و نقشه بهتر از انتظار جواب می‌دهد.', 'weakness', 'نقطه‌ضعف', 'با for هم می‌آید: have a weakness for یعنی نتوانستن جلوی چیزی مقاومت کردن.', 'My biggest weakness is time management.'],
    ['MuG157PWMWI', 'Stalker Superhero', 'B1', 'قهرمان تازه می‌خواهد رکسان را تحت تأثیر قرار بدهد و خراب می‌کند.', 'give someone a chance', 'به کسی فرصت دادن', 'دو مفعول پشت هم می‌آید، بدون to.', 'Give me a chance to explain.'],
  ] },
  { name: 'The Boss Baby', fa: 'بچه رئیس', year: 2017, anim: true, rows: [
    ['rxkB20Tpvx0', 'Where Babies Come From', 'A2', 'تیم می‌خواهد بداند برادر تازه‌اش از کجا آمده.', 'where … come from', '… از کجا می‌آید', 'from آخر سؤال می‌ماند: Where do you come from?', 'Where does this word come from?'],
    ['IJnig4nc0xg', 'Tim vs. Baby Gang', 'B1', 'تیم صدای بچه‌ها را ضبط کرده و همه دنبالش‌اند.', 'get away with', 'از زیر مجازات کاری در رفتن', 'سه‌قسمتی و جدانشدنی است.', "You won't get away with this!"],
    ['UXldWskFeFY', 'A Family of My Own', 'A2', 'دو برادر می‌فهمند دلشان برای هم تنگ شده.', 'of my own', 'مال خودم', 'بعد از اسم می‌آید: a room of my own.', 'I want a place of my own.'],
  ] },
  { name: 'The Croods', fa: 'غارنشینان', year: 2013, anim: true, rows: [
    ['GaUGoueAS4Y', 'Hunting for Breakfast', 'A2', 'خانوادهٔ غارنشین برای صبحانه یک شکار دیوانه‌وار راه می‌اندازد.', 'have … for breakfast', 'برای صبحانه … خوردن', 'برای وعده‌ها have از eat طبیعی‌تر است و breakfast بدون the می‌آید.', 'I had eggs for breakfast.'],
    ['w6ivjvOqBy0', 'Family Finds Fire', 'A2', 'خانواده برای اولین بار آتش می‌بیند.', 'try + -ing', 'امتحان کردن یک کار', 'try doing یعنی آزمایش کن؛ try to do یعنی تلاش کن.', 'Try restarting your phone.'],
  ] },
  { name: 'Hotel Transylvania', fa: 'هتل ترانسیلوانیا', year: 2012, anim: true, rows: [
    ['Axru07JeBig', "Daddy's Girl", 'A2', 'دراکولا دخترش را از کودکی بزرگ می‌کند و مراقبش است.', 'look after', 'مراقبت کردن', 'در آمریکا take care of رایج‌تر است.', 'Can you look after my cat this weekend?'],
    ['vHBKdIq9RGs', 'Johnnystein', 'B1', 'دراکولا جانی را به‌جای هیولا جا می‌زند.', 'make up', 'از خود درآوردن', 'جداشدنی است: make something up. معنی آشتی کردن هم دارد.', 'He made up an excuse.'],
  ] },
  { name: 'Sing', fa: 'آواز', year: 2016, anim: true, rows: [
    ['WDAlAqy9WUM', 'Open the Doors', 'A2', 'صف بلندی از حیوان‌ها برای تست آواز پشت در ایستاده است.', 'line up', 'صف کشیدن', 'اسمش هم هست: lineup، یعنی فهرست اجراکننده‌ها.', 'People lined up around the block.'],
    ['ukl9qBvRXfc', '$100,000 Prize', 'B1', 'اشتباه تایپی، جایزه را صد هزار دلار کرده است.', 'by mistake', 'اشتباهی', 'هم‌معنی accidentally. نگو with mistake.', 'I sent the email by mistake.'],
  ] },
  { name: 'Puss in Boots: The Last Wish', fa: 'گربهٔ چکمه‌پوش: آخرین آرزو', year: 2022, anim: true, rows: [
    ['V7ozT7RIm18', "I'm Death", 'B2', 'گربه می‌فهمد حریفش واقعاً کیست.', 'literally', 'به معنی واقعی کلمه', 'در گفتار برای تأکید هم می‌آید، ولی در نوشتار رسمی مراقبش باش.', 'I literally ran all the way here.'],
    ['sScNmeVZWao', 'A Brush With Death', 'B2', 'دکتر به گربه می‌گوید فقط یک جان برایش مانده است.', 'a brush with death', 'تا دم مرگ رفتن', 'brush یعنی تماس کوتاه؛ a brush with the law هم داریم.', 'After his brush with death, he quit smoking.'],
    ['OawVcKZ-xRw', "Big Jack Horner and the Baker's Dozen", 'B2', 'جک هورنر با آدم‌هایش وارد ماجرا می‌شود.', "a baker's dozen", 'سیزده تا', 'dozen یعنی دوازده و بعد از عدد s نمی‌گیرد: two dozen eggs.', "She bought a baker's dozen of cookies."],
    ['Vok_I2oYQsg', 'Team Friendship', 'B1', 'پریتو برای گروه سه‌نفره‌شان اسم گذاشته است.', 'be in this together', 'با هم در این ماجرا بودن', 'وقتی می‌خواهی کسی را دلگرم کنی.', "Don't worry, we're in this together."],
  ] },
  { name: 'Rango', fa: 'رنگو', year: 2011, anim: true, rows: [
    ['TuBXSOUS-U4', 'The Car Crash', 'B2', 'آکواریوم رنگو وسط جاده از ماشین پرت می‌شود.', 'fall out of', 'از چیزی بیرون افتادن', 'گذشته‌اش fell out of است.', 'My phone fell out of my pocket.'],
    ['SW5_v_8r9VA', 'Between a Hawk and a Glass Place', 'B2', 'عنوان با اصطلاح معروفی شوخی می‌کند: عقاب از یک طرف، شیشه از طرف دیگر.', 'between a rock and a hard place', 'بین بد و بدتر گیر کردن', 'اصل اصطلاح این است؛ معمولاً با be یا be stuck می‌آید.', "I'm between a rock and a hard place."],
    ['XgGyrrzTBz4', 'Trouble at the Saloon', 'B2', 'رنگو وارد کافه می‌شود و خودش را قهرمان جا می‌زند.', "not from around here", 'اهل این طرف‌ها نبودن', 'جملهٔ معمول برای غریبه‌ها: You\'re not from around here, are you?', "Sorry, I'm not from around here."],
    ['de_Dik7HT6E', 'The Spirit of the West', 'B2', 'رنگو در بیابان دنبال جواب می‌گردد: من کی هستم؟', 'walk out on', 'ترک کردن و رفتن', 'با کسی یا مسئولیتی می‌آید و بار منفی دارد.', "You can't just walk out on your team."],
  ] },
  { name: 'Rise of the Guardians', fa: 'ظهور نگهبانان', year: 2012, anim: true, rows: [
    ['1OxDZKordaM', 'A New Guardian', 'B1', 'نگهبان‌ها جمع می‌شوند و ماه عضو تازه‌ای انتخاب می‌کند.', 'be chosen to', 'انتخاب شدن برای', 'مجهول با to و فعل ساده.', 'She was chosen to lead the project.'],
  ] },
  { name: 'The Grinch', fa: 'گرینچ', year: 2018, anim: true, rows: [
    ['BiPY5_H9EIw', "Can't Escape Christmas", 'B1', 'گرینچ هرجا می‌رود کریسمس دنبالش است.', "can't stand", 'تحمل نداشتن', 'بعدش اسم یا ing می‌آید: can\'t stand waiting.', "I can't stand loud music in the morning."],
    ['HGZotWs54rU', 'The Quest for Reindeer', 'B1', 'گرینچ برای نقشه‌اش گوزن لازم دارد.', 'settle for', 'به کمتر رضایت دادن', 'یعنی چیزی را که نمی‌خواستی قبول کنی.', "Don't settle for less than you deserve."],
  ] },
  { name: 'Forrest Gump', fa: 'فارست گامپ', year: 1994, rows: [
    ['vdtqSaJO-iM', 'Life Is Like a Box of Chocolates', 'B1', 'جملهٔ معروف مادر فارست دربارهٔ زندگی و جعبهٔ شکلات.', 'be like', 'مثل چیزی بودن', 'like قبل از اسم می‌آید و as قبل از جمله یا نقش.', 'Learning is like climbing a mountain.'],
    ['x2-MCPa_3rU', 'Run, Forrest, Run!', 'A2', 'بچه‌ها فارست را دنبال می‌کنند و او ناگهان می‌تواند بدود.', 'run away from', 'فرار کردن از', 'گذشته‌اش ran و شکل سوم run است.', 'Stop running away from your problems.'],
    ['4rT5fYMfEUc', 'Bubba on Shrimp', 'B1', 'بابا بی‌وقفه از میگو و راه‌های پختنش می‌گوید.', 'you can + verb', 'می‌شود …', 'you اینجا یعنی «آدم»، نه شخص خاصی. در آیلتس هم طبیعی است.', 'You can bake it, boil it, or fry it.'],
    ['-pYA8Nu2dDM', 'Peas and Carrots', 'A2', 'فارست از دوستی‌اش با جنی می‌گوید.', 'like peas and carrots', 'همیشه با هم، جورِ جور', 'تشبیه دوستانه است و در نوشتهٔ رسمی نمی‌آید.', 'My sister and I are like peas and carrots.'],
    ['d5GDFLt6Z8I', 'His Name Is Forrest', 'B1', 'جنی پسر فارست را به او معرفی می‌کند.', 'name after', 'به اسم کسی نام‌گذاری کردن', 'اغلب مجهول است: be named after.', 'I was named after my grandfather.'],
    ['HQsImiDtZds', 'First Mate', 'B1', 'ستوان دن سر قولش می‌آید تا در قایق فارست کار کند.', 'keep your word', 'سر قول خود ماندن', 'word اینجا مفرد می‌ماند.', 'He always keeps his word.'],
  ] },
  { name: 'The Pursuit of Happyness', fa: 'در جست‌وجوی خوشبختی', year: 2006, rows: [
    ['_-jXE-VvZqw', 'No Y in Happiness', 'A2', 'کریس با غلط املایی روی دیوار مهدکودک درگیر است.', "there's no … in …", 'در … حرف/چیزِ … نیست', 'بعد از no اسم بدون a یا any می‌آید.', "There's no “e” in “truly”."],
    ['xPBBnS4br9w', 'Cold Calling', 'B2', 'کریس راهی پیدا می‌کند که در روز به آدم‌های بیشتری زنگ بزند.', 'hang up', 'تلفن را قطع کردن', 'با on می‌آید: hang up on someone یعنی روی کسی قطع کردن.', "Don't hang up, I'm not finished."],
    ['UZb2NOHPA2A', 'Basketball and Dreams', 'B1', 'کریس اول پسرش را دلسرد می‌کند و بعد حرفش را پس می‌گیرد.', "don't let anyone tell you", 'نگذار کسی به تو بگوید', 'بعد از let مفعول و فعل بدون to می‌آید.', "Don't let anyone tell you it's too late."],
    ['szsU_Ce1Uss', 'Job Interview after a Night in Jail', 'B2', 'کریس با لباس کثیف و رنگی سر مصاحبهٔ کاری می‌رود.', 'What would you say if …?', 'اگر … چه می‌گفتی؟', 'شرطی نوع دوم: if با گذشتهٔ ساده، بخش دیگر با would.', 'What would you say if I offered you the job?'],
    ['56fngopihOo', 'Chris Is Hired', 'B1', 'لحظه‌ای که کریس منتظرش بود.', 'be hired', 'استخدام شدن', 'get hired هم رایج و خودمانی‌تر است.', 'She was hired right after the interview.'],
  ] },
  { name: 'Patch Adams', fa: 'پچ آدامز', year: 1998, rows: [
    ['bKLQBuSPVwQ', 'Patch Earns His Nickname', 'B1', 'پچ اسم مستعارش را از یک بیمار دیگر می‌گیرد.', 'see past', 'فراتر از ظاهر چیزی را دیدن', 'یعنی گیرِ مانع یا ظاهر نماندن.', 'Try to see past the problem.'],
    ['byPJ22JDFjI', "The Children's Ward", 'A2', 'پچ بچه‌های بستری را می‌خنداند.', 'cheer up', 'شاد کردن، روحیه گرفتن', 'جداشدنی است: cheer him up.', 'We visited her to cheer her up.'],
    ['jNN6FI1Gcr8', 'To Be a Great Doctor', 'B2', 'بحث پچ دربارهٔ اینکه پزشک خوب یعنی چه.', 'care about', 'اهمیت دادن به', 'care for هم یعنی مراقبت کردن. حرف اضافه معنی را عوض می‌کند.', 'Good doctors care about their patients.'],
    ['Pr9ruvxA3K4', 'You Treat a Person', 'B2', 'دفاع پچ جلوی هیئت پزشکی.', 'treat a patient for', 'درمان بیمار برای یک بیماری', 'treat یعنی درمان؛ cure یعنی خوب کردن کامل.', 'He was treated for pneumonia.'],
  ] },
  { name: 'Good Will Hunting', fa: 'ویل هانتینگ نابغه', year: 1997, rows: [
    ['VACyePvKAa0', "It's Not Your Fault", 'B1', 'روان‌شناس یک جمله را آن‌قدر تکرار می‌کند تا ویل باورش کند.', 'be your fault', 'تقصیر تو بودن', 'با for هم می‌آید: be at fault for.', "It's nobody's fault."],
    ['gqHRz6SrfiA', 'How You Like Them Apples?', 'B2', 'ویل به رقیبش کنایه می‌زند. زبان خیابانی است.', 'how do you like …?', '… چطور است؟ به نظرت؟', 'شکل درستش them ندارد؛ them apples گرامر محاوره‌ای و غیراستاندارد است.', 'How do you like your new job?'],
    ['vTLcbg8zsf8', 'You Got Something None of Us Have', 'B2', 'چاکی به ویل می‌گوید حق ندارد استعدادش را هدر بدهد. فحش دارد.', 'none of us', 'هیچ‌کدام از ما', 'با فعل مفرد رسمی‌تر و با فعل جمع محاوره‌ای‌تر است.', 'None of us knew the answer.'],
  ] },
  { name: 'Back to the Future', fa: 'بازگشت به آینده', year: 1985, rows: [
    ['pLRk4xG-JCI', 'The DeLorean', 'B2', 'داک ماشین زمانش را به مارتی نشان می‌دهد.', 'are you telling me …?', 'یعنی می‌خواهی بگویی …؟', 'برای تعجب و ناباوری؛ بعدش جملهٔ خبری می‌آید.', 'Are you telling me you did it alone?'],
    ['AM5EYO5wWMA', 'Back to the Future', 'B1', 'داک برمی‌گردد و مارتی را با خودش می‌برد.', 'have to + verb', 'مجبور بودن، باید', 'در گفتار have to شنیده می‌شود «hafta».', 'You have to come with me.'],
  ] },
  { name: 'Legally Blonde', fa: 'بلوند قانونی', year: 2001, rows: [
    ['yfy4and2vPg', 'Warner Breaks Up With Elle', 'B1', 'ال منتظر خواستگاری است، ولی وارنر حرف دیگری دارد.', 'break up with', 'رابطه را تمام کردن', 'گذشته‌اش broke up است.', 'She broke up with him last week.'],
    ['xs3_hNYAVRw', 'Impressing Professor Callahan', 'B2', 'ال سر کلاس حقوق جواب خوبی می‌دهد.', 'make a point', 'نکته‌ای را مطرح کردن', 'good point! یعنی حرف خوبی زدی.', 'You make a good point.'],
    ['HZtQl0lF3OE', 'Awarded an Internship', 'B1', 'اسم‌های پذیرفته‌شده‌ها روی تابلو می‌رود.', 'get an internship', 'کارآموزی گرفتن', 'با at برای محل: an internship at a hospital.', 'I got an internship at a drug company.'],
  ] },
  { name: 'The Devil Wears Prada', fa: 'شیطان پرادا می‌پوشد', year: 2006, rows: [
    ['2PjZAeiU7uM', 'Gird Your Loins!', 'B2', 'رئیس زودتر رسیده و کل دفتر به هم می‌ریزد.', 'gird your loins', 'خودت را برای سختی آماده کن', 'عبارت قدیمی و شوخی است. معمولی‌اش: Brace yourself.', 'Gird your loins, the exam starts in five minutes.'],
    ['-qdHE9-8spU', 'Everyone Wants to Be Us', 'B2', 'میراندا در ماشین با اندی دربارهٔ انتخاب‌هایش حرف می‌زند.', 'what if', 'اگر … چه؟', 'با حال ساده برای احتمال واقعی و با گذشته برای فرض دور.', "What if I don't want this life?"],
  ] },
  { name: 'Mrs. Doubtfire', fa: 'خانم دات‌فایر', year: 1993, rows: [
    ['6wC2DqFJ7UE', 'I Do Voices', 'B2', 'از دنیل می‌پرسند چه مهارتی دارد و او صدا پشت صدا درمی‌آورد.', 'do + a skill', 'بلد بودن و انجام دادن کاری', 'do برای مهارت‌ها: do voices, do accents, do yoga.', 'She does great impressions.'],
    ['AqNEZ_QgvI4', 'Looks Like a Lady', 'B1', 'دنیل دارد به خانم دات‌فایر تبدیل می‌شود.', 'look like', 'شبیه بودن، به نظر رسیدن', 'look like قبل از اسم و look قبل از صفت: You look tired.', 'You look like your mother.'],
  ] },
  { name: 'The Terminal', fa: 'ترمینال', year: 2004, rows: [
    ['ZcMIH_LUXWI', 'Tom Hanks Tries to Sleep', 'A2', 'ویکتور در فرودگاه دنبال جایی برای خواب می‌گردد.', 'fall asleep', 'خواب رفتن', 'fall asleep لحظهٔ خواب رفتن است؛ be asleep یعنی خواب بودن.', "I couldn't fall asleep last night."],
    ['O_9UWQLfBUk', 'Tom Hanks Wants a Job', 'A2', 'ویکتور با انگلیسی کمش دنبال کار می‌گردد.', 'apply for a job', 'درخواست کار دادن', 'for برای کار و to برای شرکت یا دانشگاه: apply to a university.', 'I applied for a job at the airport.'],
    ['Nz27kBa8qNc', 'Awkward Airport Date', 'B1', 'قرار شام در فرودگاه و سوءتفاهم‌های زبانی.', 'awkward', 'معذب‌کننده، ناجور', 'هم برای آدم، هم موقعیت: an awkward silence.', 'There was an awkward silence.'],
    ['wieg1g87EtA', 'Tom Hanks Leaves the Airport', 'A2', 'بعد از ماه‌ها، ویکتور بالاخره بیرون می‌رود.', "it's time to", 'وقتش است که', 'بعد از to فعل ساده. شکل دیگر: It\'s time we left.', "It's time to go home."],
  ] },
  { name: 'Home Alone', fa: 'تنها در خانه', year: 1990, rows: [
    ['_qu4ZBCU6Fc', 'Kevin Washes Up', 'A2', 'کوین تنهاست و مثل بزرگ‌ترها حمام می‌رود و به خودش می‌رسد.', 'wash up', 'دست و رو شستن', 'در آمریکا یعنی شستن دست و صورت؛ در بریتانیا یعنی ظرف شستن.', 'Go wash up before dinner.'],
  ] },
  { name: 'Matilda', fa: 'ماتیلدا', year: 1996, rows: [
    ['Ey-zuaZV8pM', 'They Named Her Matilda', 'A2', 'راوی از تولد و کودکی ماتیلدا می‌گوید. روایت آرام و واضح است.', 'by the time', 'تا وقتی که', 'بخش دیگر جمله اغلب گذشتهٔ کامل است.', 'By the time I was four, I had learned to read.'],
    ['q289a8P8Ht8', 'Escape from Trunchbull', 'B1', 'ماتیلدا و خانم هانی یواشکی به خانهٔ ترانچبول رفته‌اند.', 'sneak in', 'یواشکی وارد شدن', 'گذشته در آمریکا snuck یا sneaked است.', 'We snuck in through the back door.'],
    ['mwMmZ8dtWNM', 'A Loving Family', 'A2', 'ماتیلدا خانواده‌ای پیدا می‌کند که دوستش دارد.', 'adopt', 'به فرزندی گرفتن', 'با adapt (سازگار شدن) اشتباه نشود.', 'They adopted a little girl.'],
  ] },
  { name: 'Groundhog Day', fa: 'روز موش خرما', year: 1993, rows: [
    ['XqSYC_vwhDg', 'Ned Ryerson!', 'B2', 'همکلاسی قدیمی و پرحرف، فیل را وسط خیابان گیر می‌آورد.', "don't you remember me?", 'مرا یادت نیست؟', 'سؤال منفی، تعجب یا انتظار جواب مثبت را نشان می‌دهد.', "Don't you remember me? We were in the same class."],
    ['uw63_YyNsF4', "Phil's a God", 'B1', 'فیل ثابت می‌کند که همه را از قبل می‌شناسد.', 'how do you know', 'از کجا می‌دانی', 'در فارسی «از کجا»، ولی در انگلیسی how.', 'How do you know my name?'],
    ['ZNn6J56J5HE', 'Happy in Love', 'A2', 'بالاخره صبح دیگری از راه می‌رسد.', 'no matter what', 'هر اتفاقی هم بیفتد', 'بعدش فعل حال می‌آید، نه will.', "No matter what happens, I'm happy now."],
  ] },
  { name: 'The Truman Show', fa: 'نمایش ترومن', year: 1998, rows: [
    ['MdwuW8n3JYA', 'Good Afternoon, Good Evening and Good Night', 'A2', 'شروع یک روز معمولی ترومن و سلام معروفش به همسایه‌ها.', "in case I don't see you", 'اگر ندیدمت', 'بعد از in case زمان حال می‌آید، نه will.', "Take an umbrella in case it rains."],
  ] },
  { name: 'Mean Girls', fa: 'دختران بدجنس', year: 2004, rows: [
    ['re5veV2F7eY', 'Meeting the Plastics', 'B1', 'کیدی اولین بار با گروه معروف مدرسه ناهار می‌خورد.', 'be home-schooled', 'در خانه درس خواندن', 'مجهول است؛ کسی به تو درس داده.', 'She was home-schooled until she was sixteen.'],
    ['6ovOboVwB7g', 'Such a Good Friend', 'B1', 'رفتار دوستانه‌ای که خیلی هم دوستانه نیست.', 'such a + adjective + noun', 'چه … خوبی', 'such قبل از a می‌آید: such a good friend، نه a such.', "You're such a good friend."],
    ['W8_POt2KlfQ', 'Sweatpants on Monday', 'B1', 'قانون لباس گروه گریبان خود رجینا را می‌گیرد.', "you can't sit with us", 'نمی‌توانی پیش ما بنشینی', 'can\'t اینجا یعنی اجازه نداری. تلفظ آمریکایی: t تقریباً شنیده نمی‌شود.', "You can't park here."],
    ['sT8wMBeVffk', "You're Plastic", 'B2', 'دوستان قدیمی کیدی رفتارش را به رویش می‌آورند.', 'turn into', 'تبدیل شدن به', 'بعدش اسم می‌آید. برای صفت بگو become یا get.', "You've turned into a different person."],
    ['sR528E5_8yI', 'A Lot of Feelings', 'B1', 'دخترهای مدرسه جمع شده‌اند و باید از هم معذرت بخواهند.', 'I wish we could all', 'کاش همه می‌توانستیم', 'بعد از wish فعل یک قدم به گذشته می‌رود: can می‌شود could.', 'I wish we could all get along.'],
  ] },
  { name: "Ferris Bueller's Day Off", fa: 'مرخصی فریس بیولر', year: 1986, rows: [
    ['ArIeIdq-LU4', "You're Letting Him Stay Home?", 'B1', 'فریس خودش را به مریضی زده و خواهرش عصبانی است.', 'let someone do', 'به کسی اجازه دادن', 'بعد از let فعل بدون to. با allow می‌گویی allow him to stay.', 'My parents let me stay home.'],
    ['Sa0N3JtEE3o', "What Aren't We Going to Do?", 'B1', 'فریس نقشهٔ یک روز بی‌نظیر را می‌کشد.', 'the question is', 'سؤال اصلی این است', 'بعدش سؤال با ترتیب عادی یا جملهٔ پرسشی کامل می‌آید.', "The question isn't when, it's how."],
    ['PDoYXZHK9aQ', 'The Sausage King of Chicago', 'B2', 'فریس با اسم جعلی میز رستوران می‌گیرد.', 'make a reservation', 'رزرو کردن', 'رسمی‌ترش reserve یا book a table. نگو do a reservation.', "I'd like to make a reservation for three."],
    ['UadgsrNyDCE', 'Life Moves Pretty Fast', 'B1', 'فلسفهٔ معروف فریس دربارهٔ زندگی.', 'once in a while', 'هر چند وقت یک‌بار', 'هم‌معنی occasionally؛ معمولاً آخر جمله.', 'Take a break once in a while.'],
  ] },
  { name: 'School of Rock', fa: 'مدرسهٔ راک', year: 2003, rows: [
    ['37oJqWp4rJM', 'The Man', 'B2', 'دویی، معلم قلابی، به بچه‌ها درس «رئیس‌ها» را می‌دهد.', 'the Man', 'صاحبان قدرت، بالادستی‌ها', 'با the و M بزرگ. اصطلاح محاوره‌ای برای سیستم و رئیس‌هاست.', "He's always complaining about the Man."],
  ] },
  { name: 'The Breakfast Club', fa: 'باشگاه صبحانه', year: 1985, rows: [
    ['Z2WZrxuwDhs', "Don't Mess With the Bull", 'B2', 'مدیر و بندر سر جریمه لج می‌کنند.', 'mess with', 'سربه‌سر کسی گذاشتن', 'معنی دست‌کاری کردن هم دارد: Don\'t mess with the settings.', "Don't mess with her when she's tired."],
    ['bTeYncx1xmI', 'Eat My Shorts', 'B2', 'جمله‌ای بی‌ادبانه که لج مدیر را درمی‌آورد. فقط برای فهمیدن، نه گفتن.', 'one more …', 'یکی دیگر', 'بعد از one more اسم مفرد می‌آید؛ two more days جمع.', 'One more word and you are out.'],
  ] },
  { name: 'The Princess Bride', fa: 'عروس شاهزاده', year: 1987, rows: [
    ['XCHKYNFH9Lk', 'Anybody Want a Peanut?', 'B1', 'بازی قافیه‌ها روی قایق.', 'anybody want …?', 'کسی … می‌خواهد؟', 'شکل کامل Does anybody want است؛ does در گفتار می‌افتد.', 'Anybody want some tea?'],
    ['I73sP93-0xA', 'My Name Is Inigo Montoya', 'B1', 'اینیگو بالاخره با قاتل پدرش روبه‌رو می‌شود.', 'prepare to', 'آماده شدن برای', 'بعد از to فعل ساده؛ prepare for قبل از اسم می‌آید.', 'Prepare to be surprised.'],
    ['wUJccK4lV74', 'To the Pain!', 'C1', 'وستلی با کلمه‌هایش می‌جنگد. واژه‌ها سخت‌اند.', 'bluff', 'بلوف زدن', 'call someone\'s bluff یعنی بلوف کسی را رو کردن.', "I think he's bluffing."],
  ] },
  { name: 'Jumanji: Welcome to the Jungle', fa: 'جومانجی: به جنگل خوش آمدید', year: 2017, rows: [
    ['C0NVo07t9UI', 'Choose Your Character', 'A2', 'چهار دانش‌آموز بازی قدیمی را روشن می‌کنند.', 'be in the middle of', 'وسط کاری بودن', 'بعدش اسم یا فعل ing می‌آید.', "I'm in the middle of something."],
    ['iKduvC0uNs8', 'Saving Jumanji', 'B1', 'آخرین مأموریت بازی.', 'have only one … left', 'فقط یک … باقی ماندن', 'left بعد از اسم می‌آید: two days left.', 'I have only one life left.'],
  ] },
  { name: 'Men in Black', fa: 'مردان سیاه‌پوش', year: 1997, rows: [
    ['1FkVXCCfg2A', 'Jeebs Loses His Head', 'B2', 'مأمور کی از فروشنده‌ای مشکوک حرف می‌کشد.', 'lose your head', 'دستپاچه شدن، کنترل را از دست دادن', 'عنوان شوخی دارد: هم اصطلاح است، هم واقعاً سرش را از دست می‌دهد.', "Stay calm. Don't lose your head."],
  ] },
  { name: 'Jurassic Park', fa: 'پارک ژوراسیک', year: 1993, rows: [
    ['PJlmYh27MHg', 'Welcome to Jurassic Park', 'B1', 'دانشمندها اولین بار دایناسور زنده می‌بینند.', 'welcome to', 'خوش آمدید به', 'welcome in غلط رایج است؛ همیشه to.', 'Welcome to our pharmacy.'],
  ] },
  { name: 'Apollo 13', fa: 'آپولو ۱۳', year: 1995, rows: [
    ['C3J1AO9z0tA', 'Houston, We Have a Problem', 'B2', 'انفجار در سفینه و گزارش به زمین.', 'we have a problem', 'مشکلی پیش آمده', 'در گزارش اصلی فضانوردها we\'ve had a problem بود؛ فیلم آن را به زمان حال برد.', 'We have a problem with the order.'],
  ] },
  { name: 'The Martian', fa: 'مریخی', year: 2015, rows: [
    ['YD1rlE5tp_0', "Let's Do the Math", 'B2', 'مارک حساب می‌کند غذا تا کی دوام دارد.', 'do the math', 'حساب‌کتاب کردن', 'به کنایه یعنی «خودت حساب کن، معلوم است».', 'Three meals a day for a year. Do the math.'],
  ] },
  { name: 'October Sky', fa: 'آسمان اکتبر', year: 1999, rows: [
    ['cP_OM5VVcSo', 'Test Launches', 'B1', 'بچه‌ها موشک پشت موشک می‌سازند و خراب می‌شود.', 'blow up', 'منفجر شدن', 'گذشته‌اش blew up است. معنی «یک‌دفعه معروف شدن» هم دارد.', 'The first rocket blew up.'],
    ['CzOH54GemVo', "He Isn't My Hero", 'B2', 'هومر به پدرش می‌گوید واقعاً دربارهٔ او چه فکر می‌کند.', 'see eye to eye', 'هم‌نظر بودن', 'بیشتر منفی به کار می‌رود، با on برای موضوع.', "We don't see eye to eye on everything."],
  ] },
  { name: 'A Beautiful Mind', fa: 'ذهن زیبا', year: 2001, rows: [
    ['dCULi2k1su4', "I Don't Like People Much", 'B1', 'نش از رابطه‌اش با آدم‌ها می‌گوید.', 'not … much', 'نه چندان', 'much در جملهٔ منفی طبیعی است؛ در مثبت بگو a lot.', "I don't go out much."],
    ['wIu7jsKRCvI', 'The Hubris of the Defeated', 'C1', 'نش بازی را می‌بازد و قبولش ندارد.', 'have the first move', 'حرکت اول را داشتن', 'معنی مجازی make the first move یعنی پیش‌قدم شدن.', 'You had the first move, so I had to defend.'],
    ['kBNrfg44w6o', "Charles Isn't There", 'B2', 'نش می‌فهمد آدمی که می‌بیند واقعی نیست.', 'imagine things', 'خیالاتی شدن', 'معمولاً استمراری می‌آید: You\'re imagining things.', "I'm not imagining things. I saw him."],
    ['JvtdUN3I8u0', "Nash's Nobel Prize", 'B2', 'سخنرانی نش هنگام گرفتن نوبل. آرام و شمرده است.', 'the reason I am', 'دلیل بودنِ من', 'بعد از reason می‌توانی why یا that بیاوری، یا هیچ‌کدام را.', "You're the reason I'm here."],
  ] },
  { name: 'Erin Brockovich', fa: 'ارین براکویچ', year: 2000, rows: [
    ['D-5P2iMf_ZA', "You're Someone to Me", 'B1', 'گفت‌وگوی صمیمی ارین و جورج.', 'be someone', 'کسی بودن، مهم بودن', 'مخالفش nobody است: I felt like a nobody.', 'I always wanted to be someone.'],
    ['kFCUCnNKmmI', 'What One Judge Decides', 'B2', 'بحث دربارهٔ راه رسیدگی به پرونده.', "it's up to", 'تصمیمش با … است', 'بعدش آدم می‌آید: It\'s up to you.', "It's up to the judge now."],
    ['AZMg4vFcRQs', 'Two Wrong Feet in Ugly Shoes', 'B2', 'ارین جلوی وکیل‌های رسمی ثابت می‌کند پرونده را از بر است.', 'get off on the wrong foot', 'از اول بد شروع کردن', 'مخالفش get off on the right foot.', 'I think we got off on the wrong foot.'],
    ['0wVgg5t2LAM', 'Surprise Evidence', 'B2', 'مدرکی که کسی انتظارش را ندارد.', 'come up with', 'پیدا کردن یا ساختن (راه‌حل، ایده)', 'سه‌قسمتی و جدانشدنی است.', 'How did you come up with that?'],
    ['mKgy5W3S6nw', "Erin's Big Bonus", 'B2', 'اِد با چهرهٔ جدی چک پاداش را می‌دهد.', 'bonus', 'پاداش', 'تلفظ آمریکایی: BOH-nəs. تکیه روی بخش اول است.', 'She got a big bonus at the end of the year.'],
  ] },
  { name: 'Moneyball', fa: 'مانی‌بال', year: 2011, rows: [
    ['JXyisZLObHc', 'We Need Money', 'B2', 'بیلی برای تیمش پول بیشتری می‌خواهد.', 'compete with', 'رقابت کردن با', 'اسمش competition و صفتش competitive است.', "We can't compete with big companies."],
    ['krZVcOMTR98', 'Billy Pushes the Scouts', 'B2', 'بیلی با استعدادیاب‌های قدیمی سر اصل مسئله بحث می‌کند.', 'the problem we are trying to solve', 'مشکلی که می‌خواهیم حل کنیم', 'جملهٔ موصولی بدون that؛ وقتی مفعول است می‌شود حذفش کرد.', "What's the problem we're trying to solve?"],
    ['fkiY6TBT4mo', 'Not Worried', 'B1', 'دختر بیلی نگران کار پدرش است.', "don't worry about", 'نگران … نباش', 'worry فعل است و worried صفت: I\'m worried about you.', "Don't worry about me."],
    ['Ofkb_7EnunM', "That's My Offer", 'B2', 'یک پیشنهاد کاری وسوسه‌کننده.', 'make an offer', 'پیشنهاد دادن', 'turn down an offer یعنی رد کردن پیشنهاد.', 'They made me an offer I liked.'],
  ] },
  { name: 'The Social Network', fa: 'شبکهٔ اجتماعی', year: 2010, rows: [
    ['VlSkPA60ujQ', "You're Breaking Up With Me?", 'C1', 'گفت‌وگوی خیلی سریع مارک و اریکا. چالش شنیداری است.', 'keep up with', 'پابه‌پای … رفتن', 'catch up with یعنی رسیدن؛ keep up with یعنی عقب نماندن.', "You talk so fast, I can't keep up with you."],
    ['y3NLNK72mzI', 'I Was Your Only Friend', 'C1', 'ادواردو در جلسهٔ رسمی از دوستی‌شان می‌گوید.', 'the only', 'تنها', 'only بعد از the و قبل از اسم می‌آید: the only friend.', 'You were the only one who helped.'],
  ] },
  { name: 'A Few Good Men', fa: 'چند مرد خوب', year: 1992, rows: [
    ['ljzkCBZuHM4', 'Galloway Confronts Kaffee', 'B2', 'گالووی از سرسری گرفتن پرونده عصبانی است.', 'take seriously', 'جدی گرفتن', 'مفعول وسط می‌آید: take it seriously.', "You're not taking this seriously."],
    ['9FnO3igOkOk', "You Can't Handle the Truth!", 'C1', 'معروف‌ترین دعوای دادگاه در سینما.', 'be entitled to', 'حق داشتن، مستحق بودن', 'بعد از to اسم می‌آید، یا فعل ساده.', "You're entitled to your opinion."],
  ] },
  { name: 'Jerry Maguire', fa: 'جری مگوایر', year: 1996, rows: [
    ['AyrP-pwDayE', 'You Had Me at Hello', 'B1', 'جری برمی‌گردد تا حرف دلش را بزند.', 'have someone at', 'از همان لحظهٔ … دل کسی را بردن', 'الگوی شوخی و محبت است: You had me at “free pizza”.', 'You had me at “free lunch”.'],
  ] },
  { name: 'Notting Hill', fa: 'ناتینگ هیل', year: 1999, accent: 'uk', rows: [
    ['RESwG23_YGw', 'Just a Girl', 'B1', 'آنا در کتاب‌فروشی از ویلیام می‌خواهد دوستش داشته باشد. لهجه‌ها: آمریکایی و بریتانیایی.', 'ask someone to do', 'از کسی خواستن که', 'to قبل از فعل لازم است: ask him to wait.', 'I asked her to help me.'],
  ] },
  { name: 'Love Actually', fa: 'عشق واقعی', year: 2003, accent: 'uk', rows: [
    ['cfNzZre-sIU', 'Would You Like It Gift Wrapped?', 'A2', 'فروشنده برای کادو کردن یک گردنبند تا ابد طولش می‌دهد. لهجهٔ بریتانیایی.', 'would you like', 'میل دارید؟ می‌خواهید؟', 'مؤدبانه‌تر از do you want. بعدش اسم یا to و فعل می‌آید.', 'Would you like a bag for that?'],
    ['nKdSvhCg3VY', 'Jamie Proposes to Aurelia', 'A2', 'جیمی با زبان دست‌وپاشکسته خواستگاری می‌کند. بخشی به پرتغالی است.', 'propose to', 'خواستگاری کردن از', 'حرف اضافه‌اش to است، نه from.', 'He proposed to her at the restaurant.'],
  ] },
  { name: 'When Harry Met Sally', fa: 'وقتی هری سالی را دید', year: 1989, rows: [
    ['mp8chvACVBk', 'A Dark Side', 'B2', 'هری و سالی در سفر جاده‌ای از نگاهشان به زندگی می‌گویند.', 'have a dark side', 'جنبهٔ تاریک داشتن', 'on the bright side یعنی جنبهٔ مثبتش این است که.', 'Everyone has a dark side.'],
    ['iEV_pQIf3Og', "Men and Women Can't Be Friends", 'B2', 'بحث معروف: زن و مرد می‌توانند فقط دوست باشند؟', 'get in the way', 'مانع شدن', 'با of می‌آید: get in the way of our friendship.', "Don't let work get in the way of your health."],
  ] },
  { name: 'Hitch', fa: 'هیچ', year: 2005, rows: [
    ['VyLNKCQa4hA', 'Dance Lessons', 'B1', 'هیچ به آلبرت یاد می‌دهد چطور نرقصد!', 'stick to', 'چسبیدن به، پایبند ماندن', 'گذشته‌اش stuck to است.', 'Stick to the basics.'],
    ['Z9uIg6mzfig', 'You Were Like a Brother to Me', 'B2', 'یک دل‌شکستگی از گذشته.', 'like a brother to me', 'برایم مثل برادر', 'to me یعنی از نگاه من.', "She's like a sister to me."],
  ] },
  { name: '50 First Dates', fa: '۵۰ قرار اول', year: 2004, rows: [
    ['oXQkiv8udF0', 'A Stranger to the Woman He Loves', 'B1', 'لوسی هر صبح همه چیز را فراموش کرده است.', 'have no memory of', 'هیچ خاطره‌ای نداشتن از', 'رسمی‌تر از I don\'t remember.', 'She has no memory of the accident.'],
    ['ymrOwkhCwLI', 'She Had No Idea', 'B1', 'لوسی نمی‌داند دور و برش واقعاً چه خبر است.', 'have no idea', 'اصلاً خبر نداشتن', 'قوی‌تر و طبیعی‌تر از I don\'t know.', 'I have no idea what you mean.'],
  ] },
  { name: 'As Good as It Gets', fa: 'بهتر از این نمی‌شود', year: 1997, rows: [
    ['EE3ikXr-s9E', 'Taking Care of the Dog', 'B1', 'ملوین بدعنق مجبور است از سگ همسایه نگهداری کند.', 'take care of', 'مراقبت کردن از', 'معنی «ترتیب کاری را دادن» هم دارد: I\'ll take care of it.', 'Who takes care of your dog?'],
    ['dqQOg0dqLYI', 'Until He Opened His Mouth', 'B2', 'ملوین با یک جمله همه چیز را خراب می‌کند.', 'pay a compliment', 'تعریف کردن از کسی', 'pay someone a compliment. با complement اشتباه نشود.', 'He paid me a compliment.'],
    ['HKLR-PQmGzo', 'Finally Opening Up', 'B2', 'ملوین کم‌کم از احساسش حرف می‌زند.', 'open up', 'سفرهٔ دل باز کردن', 'با to می‌آید: open up to someone.', 'He finally opened up to me.'],
  ] },
  { name: 'Liar Liar', fa: 'دروغگو دروغگو', year: 1997, rows: [
    ['Zh6NzOHOU8s', 'Big Liar', 'B1', 'فلچر، وکیلی که مثل آب خوردن دروغ می‌گوید.', 'tell a lie', 'دروغ گفتن', 'tell a lie و tell the truth؛ با say نمی‌آید.', 'He told a lie to his boss.'],
    ['1jQP0Y2T2OQ', 'The Truth Shall Set You Free', 'B2', 'فلچر در دادگاه فقط می‌تواند راست بگوید.', 'set free', 'آزاد کردن', 'set سه شکلش یکی است: set, set, set.', 'They set the birds free.'],
  ] },
  { name: 'Bruce Almighty', fa: 'بروس قدرتمند', year: 2003, rows: [
    ['A4k_HCZNCgs', 'This Is My Luck', 'B2', 'روز بدِ بروس، یکی پس از دیگری.', 'just my luck', 'از شانس من', 'همیشه کنایه است و برای بدشانسی.', 'It started raining. Just my luck!'],
  ] },
  { name: 'Meet the Parents', fa: 'ملاقات با والدین', year: 2000, rows: [
    ['SxJvnJyF7xA', "It's Only a Game", 'B1', 'والیبال خانوادگی زیادی جدی می‌شود.', "it's only", 'فقط … است', 'only و just اینجا هم‌معنی‌اند.', "Relax, it's only a game."],
    ['6_-kw-0PvJc', 'Greg Has to Wait', 'B1', 'گرگ باید صبر کند تا ردیفش را صدا بزنند.', 'wait for your turn', 'منتظر نوبت ماندن', 'wait your turn هم درست و رایج است.', 'Please wait for your turn.'],
  ] },
  { name: 'The Karate Kid', fa: 'بچهٔ کاراته‌باز', year: 1984, rows: [
    ['-P11Bcpyw4g', 'Wax On, Wax Off', 'A2', 'آقای میاگی با کار خانه کاراته یاد می‌دهد.', "don't forget to", 'یادت نرود که', 'forget to do یعنی کار انجام نشده؛ forget doing یعنی خاطره یادت رفته.', "Don't forget to breathe."],
  ] },
  { name: 'Field of Dreams', fa: 'مزرعهٔ رؤیاها', year: 1989, rows: [
    ['5Ay5GqJwHF8', 'If You Build It, He Will Come', 'A2', 'صدایی در مزرعهٔ ذرت با ری حرف می‌زند.', 'if + present, will', 'اگر …، …خواهد', 'شرطی نوع اول: بعد از if زمان حال می‌آید، نه will.', 'If you study, you will pass.'],
  ] },
  { name: 'Cinderella Man', fa: 'مرد سیندرلایی', year: 2005, rows: [
    ['83Jr_6b9pHA', 'The Champion of My Heart', 'B1', 'همسر جیم قبل از مبارزه به دیدنش می‌آید.', 'be proud of', 'افتخار کردن به', 'حرف اضافه‌اش of است، نه to.', "I'm so proud of you."],
  ] },
]

export interface Scene { id: string; yt: string; title: string; film: Film; level: Level; about: string; note: { en: string; fa: string; tip: string; ex: string } }
export const SCENES: Scene[] = FILMS.flatMap(film => film.rows.map(([yt, title, level, about, en, fa, tip, ex]) => ({ id: 'scene-' + yt, yt, title, film, level, about, note: { en, fa, tip, ex } })))
