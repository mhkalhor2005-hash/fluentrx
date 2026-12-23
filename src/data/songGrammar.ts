/** A grammar point a singer uses. `said` is only the few words that show it; the app finds the line on the device. */
export interface SongGrammar {
  said: string
  point: string
  fa: string
  /** Our own everyday example, not a lyric */
  ex: string
  /** Fine in a song or a chat, wrong or too informal in an exam */
  informal?: boolean
}

const g = (said: string, point: string, fa: string, ex: string): SongGrammar => ({ said, point, fa, ex })
const inf = (said: string, point: string, fa: string, ex: string): SongGrammar => ({ said, point, fa, ex, informal: true })

export const SONG_GRAMMAR: Record<string, SongGrammar[]> = {
  'count-on-me': [
    g('If you ever find yourself', 'شرطی نوع اول', 'بعد از if حال ساده می‌آید، حتی وقتی منظور آینده است. will در نیمه دیگر جمله می‌نشیند.', "If you need help, I'll call the doctor."),
    g("what we're made of", 'جمله‌واره با what', 'وقتی سؤال وسط جمله می‌آید، ترتیبش خبری می‌شود: what we are، نه what are we.', "I don't know what this drug is made of."),
    g('supposed to do', 'be supposed to', 'یعنی «قرار است» یا «باید»؛ درباره انتظار یا وظیفه. بعدش فعل ساده می‌آید.', "You're supposed to take it after meals."),
  ],
  'let-it-be': [
    g('Let it be', 'let + مفعول + فعل ساده', 'بعد از let فعل بدون to می‌آید: let it be، نه let it to be.', 'Let me check your prescription.'),
    g('There will be an answer', 'there will be', 'شکل آینده there is / there are است و برای مفرد و جمع فرقی نمی‌کند.', 'There will be two speakers at the conference.'),
    g('When I find myself', 'when + حال ساده', 'برای چیزی که هر بار تکرار می‌شود، هر دو طرف جمله حال ساده است.', 'When I feel tired, I go for a walk.'),
  ],
  'stand-by-me': [
    g("I won't be afraid", "won't = will not", 'منفی will است. در تلفظ، صدای /oʊ/ دارد و با want فرق می‌کند.', "I won't be late again."),
    g('as long as you stand', 'as long as + حال ساده', 'یعنی «تا وقتی که / به شرطی که». مثل if، بعدش will نمی‌آید.', "It's safe as long as you follow the dose."),
    g('when the night has come', 'حال کامل بعد از when', 'has come نشان می‌دهد اول آن کار کامل می‌شود و بعد بقیه جمله اتفاق می‌افتد.', "Call me when you've finished your report."),
  ],
  'wonderful-world': [
    g('what a wonderful world', 'What a + صفت + اسم', 'برای ابراز احساس. اسم قابل‌شمارش مفرد a می‌خواهد؛ جمع و غیرقابل‌شمارش نه: What nice people!', 'What a helpful pharmacist!'),
    g('I hear babies cry', 'hear / see + مفعول + فعل ساده', 'بعد از فعل‌های حسی، برای شنیدن یا دیدن کل یک کار، فعل ساده می‌آید.', 'I heard someone call my name.'),
    g('much more', 'تأکید روی صفت برتر', 'برای «خیلی بیشتر» می‌گوییم much more، نه very more.', 'This one works much better than the old one.'),
  ],
  yesterday: [
    g('I used to be', 'used to + فعل ساده', 'چیزی که در گذشته درست بود و حالا نیست.', 'I used to be afraid of speaking.'),
    g('looks as though', 'look as though', 'یعنی «به نظر می‌رسد که». as if هم همین معنی را دارد.', "It looks as though it's going to rain."),
    g("she wouldn't say", "wouldn't برای امتناع", 'اینجا یعنی «حاضر نشد»؛ درباره یک بار نپذیرفتن در گذشته.', "I asked him why, but he wouldn't tell me."),
  ],
  imagine: [
    g('no heaven', 'there is no + اسم', 'no قبل از اسم می‌آید و فعل مثبت می‌ماند: There is no time = There isn’t any time.', 'There is no cure for this disease yet.'),
    g('hard to do', 'it is + صفت + to', 'it فاعل صوری است و موضوع اصلی بعد از to می‌آید.', "It isn't easy to learn a language alone."),
    g("I'm not the only one", 'the only one', 'only در این ساختار the می‌خواهد و one جای اسم را می‌گیرد تا تکرار نشود.', "You're not the only one who feels nervous."),
  ],
  'country-roads': [
    g('to the place I belong', 'حذف where', 'کاملش the place where I belong است. بعد از place، در گفتار where معمولاً می‌افتد.', 'This is the place I grew up.'),
    g('should have been home', 'should have + قسمت سوم', 'کاری که باید می‌شد و نشد؛ معمولاً با حسرت. در گفتار should’ve شنیده می‌شود.', 'I should have called you earlier.'),
    g('take me home', 'home بدون to', 'home اینجا قید است، پس to نمی‌گیرد: go home، take me home.', "I'm going home now."),
  ],
  perfect: [
    g('when we fell in love', 'گذشته ساده با when', 'دو اتفاق در گذشته: هر دو گذشته ساده‌اند. fell گذشته بی‌قاعده fall است.', 'I was ten when we moved to Tehran.'),
    g('not knowing what it was', 'عبارت با ing-', 'به جای and we did not know. وقتی فاعل دو بخش یکی است، می‌شود کوتاهش کرد.', 'Not knowing the answer, I stayed quiet.'),
    g("I don't deserve this", 'فعل‌های حالتی', 'deserve، know و need معمولاً ing نمی‌گیرند: I am deserving اشتباه است.', 'You deserve a good result.'),
  ],
  'let-her-go': [
    g("when it's burning low", 'حال استمراری در عبارت زمان', 'برای وضعیتی که همان لحظه در جریان است.', "Don't call me when I'm driving."),
    g('when you let her go', 'let + مفعول + فعل ساده', 'let در گذشته هم let است. بعدش go بدون to می‌آید.', "My boss let me go home early."),
    g("when you're missing home", 'miss', 'miss یعنی «دلتنگ بودن» و مفعول مستقیم می‌گیرد: miss you، نه miss for you.', 'I miss my family.'),
  ],
  'im-yours': [
    g("I won't hesitate", 'will برای تصمیم و قول', 'برای قول دادن یا تصمیم همان لحظه will می‌آید، نه going to.', "Don't worry, I won't tell anyone."),
    g('no need to complicate', 'there is no need to', 'یعنی «لازم نیست». مؤدبانه‌تر از you don’t need to است.', "There's no need to pay now."),
    g("I'm yours", 'ضمیر ملکی', 'yours به‌تنهایی می‌آید و بعدش اسم نمی‌گیرد: your book ولی this is yours.', 'Is this pen yours?'),
  ],
  'a-thousand-years': [
    g('I have loved you for', 'حال کامل + for', 'کاری که از گذشته شروع شده و هنوز ادامه دارد. for با طول مدت، since با نقطه شروع.', 'I have studied pharmacy for four years.'),
    g('afraid to fall', 'afraid to + فعل', 'یعنی «از ترس، حاضر نیستم کاری را بکنم». برای نگرانی از یک اتفاق afraid of می‌آید.', "Don't be afraid to make mistakes."),
    g('for a thousand more', 'عدد + more', 'more بعد از عدد یعنی «... تای دیگر».', 'I need two more days.'),
  ],
  'hey-there-delilah': [
    g("what's it like", "What's it like?", 'یعنی «چه‌جوری است؟» و توصیف می‌خواهد. با do you like فرق دارد.', "What's your new job like?"),
    g('a thousand miles away', 'فاصله + away', 'اول فاصله، بعد away. حرف اضافه لازم ندارد؛ برای مبدأ from می‌آید.', 'The pharmacy is two blocks away.'),
    g('be done with school', 'be done with', 'یعنی «تمام کردن». در گفتار آمریکایی خیلی رایج است.', "I'll be done with my shift at eight."),
  ],
  memories: [
    g('wish you were here', 'wish + گذشته', 'آرزو درباره حال با فعل گذشته گفته می‌شود: کاش الان اینجا بودی.', 'I wish I had more time.'),
    g("everything we've been through", 'حال کامل برای تجربه', 'go through یعنی از سر گذراندن. زمان دقیق مهم نیست، پس حال کامل می‌آید.', "We've been through a lot this year."),
    inf('did not know no pain', 'منفی دوتایی', 'در ترانه برای تأکید است. انگلیسی معیار یک منفی می‌خواهد: I did not know any pain.', "I didn't feel any pain."),
  ],
  'fast-car': [
    inf('I got a plan', 'got به جای have got', 'در گفتار، have از have got می‌افتد. در نوشته رسمی بنویس I have a plan.', 'I have a plan for the summer.'),
    inf('been working at', 'حال کامل استمراری', 'کاری که در گذشته شروع شده و تا الان ادامه داشته. خواننده have را انداخته؛ درستش I have been working است.', "I've been learning English since school."),
    g("won't have to drive", "won't have to", 'یعنی «مجبور نخواهیم بود». must آینده ندارد، پس have to جایش می‌آید.', "You won't have to wait long."),
  ],
  'someone-like-you': [
    g('I hate to turn up', 'hate to + فعل', 'یعنی «خوش ندارم این کار را بکنم»؛ راه مؤدبانه برای مزاحم شدن.', 'I hate to bother you, but I need help.'),
    g('I had hoped', 'گذشته کامل', 'امیدی که قبلاً داشتم و برآورده نشد. بعدش would می‌آید.', 'I had hoped you would come.'),
    g("it isn't over", 'be over', 'over اینجا صفت است و یعنی «تمام شده».', 'The exam is over at noon.'),
  ],
  'viva-la-vida': [
    g('I used to rule', 'used to + فعل ساده', 'وضعیت یا عادت گذشته که دیگر نیست. منفی و سؤالش use to می‌شود: Did you use to ...?', 'I used to work at night.'),
    g('Seas would rise', 'would برای عادت گذشته', 'کار تکراری در گذشته. برای وضعیت (بودن، داشتن) would نمی‌آید و فقط used to درست است.', 'Every summer we would visit my grandparents.'),
    g('when I ruled the world', 'when + گذشته ساده', 'دوره‌ای تمام‌شده در گذشته.', 'I was happier when I lived there.'),
  ],
  yellow: [
    g('Look how they shine', 'how وسط جمله', 'ترتیب خبری می‌ماند: how they shine، نه how do they shine.', 'Look how fast he types.'),
    g('everything you do', 'حذف that', 'بعد از everything، اگر that مفعول باشد حذف می‌شود.', 'I remember everything you said.'),
    g('I wrote a song for you', 'گذشته ساده', 'یک کار تمام‌شده در گذشته. write، wrote، written.', 'I wrote an email to my professor.'),
  ],
  'the-scientist': [
    g('Nobody said it was easy', 'نقل قول غیرمستقیم', 'بعد از said، فعل یک قدم به گذشته می‌رود: is می‌شود was. nobody خودش منفی است.', 'She said the test was difficult.'),
    g('I had to find you', 'had to', 'گذشته must و have to است: «مجبور بودم».', 'I had to work last weekend.'),
    g('it would be', 'would به عنوان آینده در گذشته', 'وقتی جمله اصلی گذشته است، will به would تبدیل می‌شود.', 'He said it would be ready by Friday.'),
  ],
  'fix-you': [
    g('what you want', 'what = چیزی که', 'اینجا سؤال نیست؛ یعنی the thing that.', 'Tell me what you need.'),
    g("something you can't replace", 'حذف that', 'something that you can’t replace. چون that مفعول است، می‌شود حذفش کرد.', "There's something I want to show you."),
    g('I will try to fix you', 'try to', 'try to یعنی «تلاش کردن». try + ing یعنی چیزی را امتحانی انجام دادن.', "I'll try to finish it tonight."),
  ],
  hello: [
    g('I was wondering if', 'درخواست مؤدبانه', 'گذشته استمراری اینجا درباره گذشته نیست؛ حرف را نرم و مؤدبانه می‌کند.', 'I was wondering if you could help me.'),
    g('I must have called', 'must have + قسمت سوم', 'حدس تقریباً مطمئن درباره گذشته: «حتماً ... کرده‌ام».', 'I must have left my keys at work.'),
    g("I'm sorry for everything", 'sorry for', 'sorry for + اسم یا ing. برای فعل، sorry to هم می‌آید: sorry to hear that.', "I'm sorry for being late."),
  ],
  'thinking-out-loud': [
    g('like they used to', 'حذف فعل تکراری', 'بعد از used to فعل تکرار نمی‌شود چون قبلاً گفته شده است.', "I don't run like I used to."),
    g('people fall in love', 'حال ساده برای حقیقت کلی', 'people جمع است، پس fall بدون s می‌آید.', 'People learn in different ways.'),
    g('Will your mouth still remember', 'سؤال با will', 'will قبل از فاعل می‌آید و still قبل از فعل اصلی.', 'Will you still be here tomorrow?'),
  ],
  photograph: [
    g('Loving can hurt', 'فعل ing دار به عنوان فاعل', 'فعل با ing نقش اسم می‌گیرد و فاعل جمله می‌شود.', 'Smoking can damage your lungs.'),
    g('wait for me to come home', 'wait for + کسی + to', 'منتظر ماندن تا کسی کاری بکند. for را جا نینداز.', "I'm waiting for him to call me."),
    g('the only thing', 'the only', 'only قبل از اسم the می‌خواهد.', "It's the only pharmacy open at night."),
  ],
  'just-the-way-you-are': [
    g('when you smile', 'حقیقت همیشگی با when', 'هر دو طرف حال ساده است: هر بار این شود، آن هم می‌شود.', 'When you heat ice, it melts.'),
    g("what you're searching for", 'حرف اضافه در آخر', 'در انگلیسی طبیعی، for آخر جمله می‌ماند.', 'Is this what you were looking for?'),
    g('just the way you are', 'the way + جمله', 'یعنی «همان‌طور که». بعد از the way لازم نیست how یا that بگذاری؛ the way how غلط است.', 'I like the way you explain things.'),
  ],
  'when-i-was-your-man': [
    g('bought you flowers', 'should have + قسمت سوم', 'حسرت درباره کاری که نکرده. buy، bought، bought.', 'I should have studied more.'),
    g('a little bit bigger', 'تغییر کم با صفت برتر', 'برای تفاوت کم a little یا a bit قبل از صفت برتر می‌آید.', "Today I'm a little bit better."),
    g('I hope he buys you', 'hope + حال ساده', 'بعد از hope می‌شود با حال ساده درباره آینده حرف زد. با he، فعل s می‌گیرد.', 'I hope she gets the job.'),
  ],
  'all-of-me': [
    g('What would I do without', 'would برای موقعیت فرضی', 'یعنی «اگر نبودی چه می‌کردم؟». without جای if را گرفته است.', 'What would I do without my phone?'),
    g('all of me loves', 'all of + ضمیر', 'بعد از of ضمیر مفعولی می‌آید: all of me، all of us. اینجا فعل مفرد است.', 'All of us passed the exam.'),
    g('Even when I lose', 'even when', 'یعنی «حتی وقتی که». برای شرط even if می‌آید.', "He's calm even when he's busy."),
  ],
  'i-want-it-that-way': [
    inf("Ain't nothin' but", "ain't", 'عامیانه است و جای is not می‌آید. در آزمون بگو It is nothing but ...', "It's nothing but a small mistake."),
    g('hear you say', 'hear + مفعول + فعل ساده', 'بعد از hear کسی، فعل بدون to می‌آید.', 'I never heard him complain.'),
    g('Tell me why', 'tell + کسی', 'tell مفعول شخصی می‌خواهد و to نمی‌گیرد: tell me، ولی say to me.', 'Tell me what happened.'),
  ],
  'my-heart-will-go-on': [
    g('That is how I know', 'that is how', 'یعنی «این‌طوری است که». ترتیب بعد از how خبری است.', "That's how I learned English."),
    g('wherever you are', 'wherever', 'یعنی «هر جا که». whenever و whatever هم همین‌طور ساخته می‌شوند.', 'Call me wherever you are.'),
    g('My heart will go on', 'go on', 'فعل دوکلمه‌ای به معنی «ادامه دادن». با فعل بعدی ing می‌گیرد.', 'She went on working after lunch.'),
  ],
  'eternal-flame': [
    g('give me your hand', 'فعل دومفعولی', 'give + کسی + چیزی. شکل دیگرش give your hand to me است.', 'Can you give me the box?'),
    g('feel my heart beating', 'feel + مفعول + ing', 'ing نشان می‌دهد کار همان لحظه در جریان است.', 'I felt the ground shaking.'),
    g('Do you understand', 'سؤال حال ساده', 'understand فعل حالتی است؛ Are you understanding معمولاً درست نیست.', 'Do you understand the instructions?'),
  ],
  'hey-jude': [
    g("don't make it bad", 'make + مفعول + صفت', 'یعنی «... را ... کردن». بعد از مفعول صفت می‌آید، نه قید.', "Don't make it difficult."),
    g('Remember to let her', 'remember to', 'remember to یعنی «یادت باشد بکنی»؛ remember + ing یعنی «یادم است که کردم».', 'Remember to take your pills.'),
    g('to make it better', 'to برای هدف', 'to + فعل، منظور کار را می‌گوید. for make غلط است.', 'I called to ask a question.'),
  ],
  'here-comes-the-sun': [
    g('Here comes the sun', 'جابه‌جایی فاعل بعد از here', 'با اسم، فعل جلو می‌آید: Here comes the bus. با ضمیر نه: Here it comes.', 'Here comes our taxi!'),
    g("it's been a long", 'حال کامل', "it's اینجا it has است، نه it is. چون بعدش been آمده.", "It's been a busy week."),
    g('it feels like years', 'feel like + اسم', 'یعنی «انگار ...». در گفتار خیلی پرکاربرد است.', 'It feels like a dream.'),
  ],
  'sound-of-silence': [
    g("I've come to talk", 'حال کامل + to هدف', 'آمده‌ام و الان اینجا هستم؛ to talk هدف را می‌گوید.', "I've come to pick up my prescription."),
    g('while I was sleeping', 'while + گذشته استمراری', 'کار طولانی که وسطش اتفاق دیگری افتاده است.', 'Someone called while I was sleeping.'),
    g('talking without speaking', 'without + ing', 'بعد از حرف اضافه، فعل ing می‌گیرد.', 'He left without saying goodbye.'),
  ],
  'every-breath-you-take': [
    g('every breath you take', 'every + مفرد، حذف that', 'every اسم مفرد می‌خواهد. that هم حذف شده: every breath (that) you take.', 'I like every song you play.'),
    g("I'll be watching you", 'آینده استمراری', 'کاری که در زمانی در آینده در جریان است.', "I'll be working at nine tomorrow."),
    g("Since you've gone", 'since', 'since نقطه شروع را می‌گوید و جمله اصلی حال کامل می‌گیرد.', "Since you left, it's been quiet."),
  ],
  'nothing-else-matters': [
    g('nothing else matters', 'nothing + فعل مفرد مثبت', 'nothing خودش منفی و مفرد است: nothing matters، نه nothing doesn’t matter.', 'Nothing else works for my headache.'),
    g("Couldn't be much more", "couldn't be more", 'یعنی «از این بیشتر نمی‌شود»؛ معنی‌اش مثبت و پرتأکید است.', "I couldn't be happier."),
    inf('Never opened myself', 'حذف فاعل', 'فاعل و have افتاده‌اند: I have never opened myself. در نوشته رسمی کاملش کن.', 'I have never spoken like this before.'),
  ],
  'everybody-hurts': [
    g('Everybody hurts', 'everybody + فعل مفرد', 'معنی‌اش جمع است ولی فعلش مفرد: hurts با s.', 'Everybody makes mistakes.'),
    g("Don't let yourself go", 'ضمیر بازتابی', 'yourself یعنی فاعل و مفعول یکی است. let yourself go هم اصطلاح است: خود را رها کردن.', "Don't blame yourself."),
    g("you've had enough", 'حال کامل + enough', 'have had enough یعنی «دیگر به اینجایم رسیده».', "I've had enough of this noise."),
  ],
  'i-will-always-love-you': [
    g('If I should stay', 'if + should', 'رسمی و ادبی است: «اگر احیاناً». در گفتار If I stayed رایج‌تر است.', 'If you should need help, call this number.'),
    g('I would only be', 'شرطی نوع دوم', 'نتیجه یک موقعیت فرضی با would گفته می‌شود.', 'If I had time, I would travel more.'),
    inf('treats you kind', 'صفت به جای قید', 'برای توصیف فعل قید لازم است: treats you kindly. در ترانه به‌خاطر وزن kind آمده.', 'The nurse treated me kindly.'),
  ],
  'dont-know-why': [
    g("I don't know why I didn't", 'سؤال غیرمستقیم', 'بعد از why ترتیب خبری است: why I didn’t come، نه why didn’t I come.', "I don't know why he left."),
    g('I saw the sun', 'till + گذشته ساده', 'till همان until است و غیررسمی‌تر. l آن دوتاست.', 'We talked till the café closed.'),
    g('I wished that I could', 'wish + could', 'آرزوی توانایی: could می‌آید، نه can.', 'I wish I could speak French.'),
  ],
  'bad-day': [
    g('You had a bad day', 'have a ... day', 'در انگلیسی روز بد را have می‌کنیم. برای آرزو هم: Have a nice day!', 'I had a long day at work.'),
    g('we needed the most', 'صفت برترین', 'the most اینجا قید است: «بیشتر از همه».', 'Sleep is what I need the most.'),
    g('just to hit', 'to برای هدف', 'just to یعنی «فقط برای اینکه».', 'I called just to say hi.'),
  ],
  'love-story': [
    g('when I first saw you', 'first قبل از فعل', 'اینجا first یعنی «برای اولین بار» و قبل از فعل اصلی می‌آید.', 'When I first met her, she was a student.'),
    g('tired of waiting', 'tired of + ing', 'بعد از of فعل ing می‌گیرد. tired from یعنی خسته به‌خاطر یک کار.', "I'm tired of studying the same thing."),
    g("I'll be waiting", 'آینده استمراری', 'کاری که در آن لحظه آینده در جریان است.', "I'll be waiting outside at six."),
  ],
  'you-belong-with-me': [
    g('like I do', 'do به جای فعل تکراری', 'do جای فعلی را گرفته که قبلاً آمده. در نوشته رسمی as I do بهتر است.', "Nobody cooks like she does."),
    g('the one who understands you', 'who + فعل', 'فعل بعد از who با the one هماهنگ می‌شود، پس s می‌گیرد: understands.', "She's the one who helps everybody."),
    g('on the phone', 'حرف اضافه on', 'on the phone یعنی «مشغول حرف زدن با تلفن». in the phone غلط است.', "He's on the phone right now."),
  ],
  firework: [
    g('Do you ever feel', 'ever در سؤال', 'یعنی «تا حالا شده» یا «هیچ‌وقت». در جمله منفی never جایش می‌آید.', 'Do you ever feel nervous before exams?'),
    g("You don't have to feel", "don't have to", 'یعنی «لازم نیست». با mustn’t (نباید) اشتباه نگیر.', "You don't have to come if you're tired."),
    inf('gotta ignite', 'gotta', 'کوتاه‌شده have got to در گفتار است. در نوشته have to بنویس.', 'You have to believe in yourself.'),
  ],
  happy: [
    g("what I'm about to say", 'be about to', 'یعنی «همین الان می‌خواهم». برای آینده خیلی نزدیک.', "I'm about to leave the house."),
    g('It might seem', 'might', 'احتمال ضعیف‌تر از may یا will. بعدش فعل ساده بدون to می‌آید.', 'It might rain tonight.'),
    inf("Can't nothing", 'منفی دوتایی و جابه‌جا', 'گویش عامیانه است. معیارش Nothing can bring me down است.', 'Nothing can stop you.'),
  ],
  'counting-stars': [
    g('losing sleep', 'حال کامل استمراری با lately', 'با lately درباره این روزها، have been + ing می‌آید. خواننده have را تقریباً نمی‌گوید.', "Lately I've been sleeping badly."),
    g('makes me feel alive', 'make + مفعول + فعل ساده', 'بعد از make کسی، فعل بدون to می‌آید: makes me feel، نه makes me to feel.', 'This song makes me smile.'),
    g("we'll be counting stars", 'آینده استمراری', 'will be + ing: کاری که در آینده در جریان خواهد بود.', "This time tomorrow I'll be flying."),
  ],
  demons: [
    g('No matter what', 'no matter what', 'یعنی «هر چه هم که». بعدش ترتیب خبری و حال ساده می‌آید.', "No matter what you say, I'll go."),
    g('where my demons hide', 'where به معنی جایی که', 'اینجا سؤالی نیست: the place where. ترتیب خبری می‌ماند.', 'This is where I work.'),
    inf('I wanna hide', 'wanna', 'want to در گفتار سریع wanna می‌شود. فقط در گفتار؛ در نوشته want to.', 'I want to tell you something.'),
  ],
  'someone-you-loved': [
    g('used to being', 'get used to + ing', 'یعنی «عادت کردن به». to اینجا حرف اضافه است، پس ing می‌گیرد. با used to + فعل ساده فرق دارد.', "I'm getting used to waking up early."),
    g('someone you loved', 'حذف who', 'someone (who) you loved. وقتی who مفعول است می‌افتد.', "She's someone I trust."),
    g('I need somebody to', 'need + کسی + to', 'نیاز به کسی که کاری بکند.', 'I need someone to help me.'),
  ],
  'how-to-save-a-life': [
    g('I would have stayed up', 'شرطی نوع سوم', 'would have + قسمت سوم: نتیجه‌ای که در گذشته پیش نیامد.', 'I would have called, but my phone was dead.'),
    g('Had I known how', 'حذف if با جابه‌جایی', 'Had I known همان If I had known است؛ رسمی‌تر و برای نمره بالا عالی.', 'Had I known, I would have come.'),
    g('Where did I go wrong', 'go wrong', 'go + صفت یعنی «... شدن»، معمولاً به سمت بد: go wrong، go bad.', 'Something went wrong with the order.'),
  ],
  flowers: [
    g('I can buy myself', 'ضمیر بازتابی', 'وقتی فاعل و مفعول یکی‌اند: myself، نه me.', 'I made myself a cup of tea.'),
    inf('I can love me', 'me به جای myself', 'دستور معیار I can love myself است. خواننده عمداً me گفته.', "It's important to love yourself."),
    g('better than you can', 'مقایسه با than', 'بعد از than فقط فعل کمکی تکرار می‌شود: than you can.', 'She swims better than I can.'),
  ],
  'it-must-have-been-love': [
    g('It must have been love', 'must have been', 'حدس مطمئن درباره گذشته: «حتماً عشق بود».', 'It must have been difficult for you.'),
    g("it's over now", 'be over', 'یعنی «تمام شده». it is finished هم درست است ولی over طبیعی‌تر است.', 'Is the meeting over?'),
    g('from the moment we', 'the moment + جمله', 'from the moment یعنی «از همان لحظه‌ای که». when لازم ندارد.', 'I liked her from the moment we met.'),
  ],
  'heal-the-world': [
    g('Make it a better place', 'make + مفعول + اسم', 'یعنی «... را به ... تبدیل کردن».', 'Let’s make it a better app.'),
    g('There are people dying', 'there are + اسم + ing', 'people جمع است، پس there are. ing کار در جریان را نشان می‌دهد.', 'There are people waiting outside.'),
    g('for the living', 'the + صفت', 'the living یعنی «زندگان»؛ یک گروه کامل. the sick و the elderly هم همین‌طورند.', 'Nurses care for the sick.'),
  ],
  complicated: [
    g('make things so complicated', 'make + مفعول + صفت', 'complicated صفت است: «پیچیده». فعلش complicate است.', "Don't make things harder."),
    g("like you're somebody else", 'like + جمله', 'یعنی «انگار که». در نوشته رسمی as if بهتر است.', "He talks like he's an expert."),
    g('gets me frustrated', 'get + کسی + صفت', 'یعنی «کسی را ... کردن». برای احساس خود آدم ed- می‌آید: frustrated، نه frustrating.', 'Traffic gets me angry.'),
  ],
  stronger: [
    g("What doesn't kill you", 'جمله‌واره به عنوان فاعل', 'کل عبارت what... فاعل است و مفرد حساب می‌شود، پس makes با s می‌آید.', 'What you eat affects your sleep.'),
    g('makes you stronger', 'make + مفعول + صفت برتر', 'یعنی «قوی‌ترت می‌کند».', 'Practice makes you better.'),
    g("Doesn't mean I'm lonely", 'alone یا lonely', 'alone یعنی تنها بودن؛ lonely یعنی احساس تنهایی. این خط دقیقاً همین فرق را می‌گوید.', "I live alone, but I'm not lonely."),
  ],
}
