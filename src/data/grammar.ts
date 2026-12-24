import type { Track } from '../lib/types'

/**
 * Hand-written grammar bank for "teach Leo" and "place your bet".
 * Every rule has two sentence pairs, so when it comes back the learner has to know the rule, not the sentence.
 * `wrong` must be clearly wrong in standard American English, on its own, without extra context.
 * `fix` is the part of `right` that proves the correction; alternatives are separated by "|".
 */
export interface Pair { wrong: string; right: string; fix: string }
export interface Rule { id: string; cat: string; ruleFa: string; whyEn: string; pairs: [Pair, Pair] }

type Row = [id: string, ruleFa: string, whyEn: string, w1: string, r1: string, f1: string, w2: string, r2: string, f2: string]

const BANK: Record<string, Row[]> = {
  articles: [
    ['a1', 'قبل از اسم شغلِ یک نفر a یا an می‌آید.', 'Jobs need a or an.', 'She is doctor.', 'She is a doctor.', 'a doctor', 'My brother is engineer.', 'My brother is an engineer.', 'an engineer'],
    ['a2', 'برای چیزی که فقط یکی از آن هست the می‌آید.', 'We use "the" for things there is only one of.', 'Sun is very hot today.', 'The sun is very hot today.', 'the sun', 'We looked at moon last night.', 'We looked at the moon last night.', 'the moon'],
    ['a3', 'وقتی دربارهٔ یک مفهوم به‌طور کلی حرف می‌زنیم the نمی‌آید.', 'No "the" when we talk about something in general.', 'The life is short.', 'Life is short.', 'life is short', 'The nature is beautiful in spring.', 'Nature is beautiful in spring.', 'nature is beautiful'],
    ['a4', 'قبل از صفت برترین (best، most) the می‌آید.', 'Superlatives need "the".', 'It was best day of my life.', 'It was the best day of my life.', 'the best day', 'This is most expensive phone here.', 'This is the most expensive phone here.', 'the most expensive'],
    ['a5', 'در hour حرف h خوانده نمی‌شود، پس an می‌گیرد.', 'The h in "hour" is silent, so it takes "an".', 'I waited for a hour.', 'I waited for an hour.', 'an hour', 'It takes half a hour.', 'It takes half an hour.', 'half an hour'],
    ['a6', 'advice و information قابل شمارش نیستند و a یا an نمی‌گیرند.', 'Advice and information are uncountable, so no "a" or "an".', 'She gave me a good advice.', 'She gave me some good advice.', 'some good advice|me good advice', 'I need an information about this course.', 'I need some information about this course.', 'some information|need information'],
  ],
  tense: [
    ['t1', 'کاری که از گذشته شروع شده و هنوز ادامه دارد have + شکل سوم می‌گیرد.', 'It started in the past and is still true, so use have + past participle.', 'I live here since 2019.', "I've lived here since 2019.", 'have lived here|have been living here', 'I know her for ten years.', "I've known her for ten years.", 'have known her'],
    ['t2', 'با زمان تمام‌شده مثل yesterday گذشتهٔ ساده می‌آید.', 'With a finished time like yesterday, use the simple past.', 'I have seen him yesterday.', 'I saw him yesterday.', 'i saw him', 'We have finished the project last week.', 'We finished the project last week.', 'we finished'],
    ['t3', 'بعد از when و before دربارهٔ آینده، زمان حال می‌آید نه will.', 'After when or before, use the present for the future, not will.', "I'll call you when I will get home.", "I'll call you when I get home.", 'when i get home', "Let's eat before he will arrive.", "Let's eat before he arrives.", 'before he arrives'],
    ['t4', 'فعل‌های حالت مثل know و belong معمولاً ing نمی‌گیرند.', 'Verbs like know and belong describe a state, so no -ing.', 'I am knowing the answer.', 'I know the answer.', 'i know', 'This bag is belonging to me.', 'This bag belongs to me.', 'belongs to me'],
    ['t5', 'بعد از didn’t فعل به شکل ساده می‌آید.', 'After didn\'t, use the base form of the verb.', "I didn't went to class.", "I didn't go to class.", 'did not go', "She didn't told me.", "She didn't tell me.", 'did not tell'],
    ['t6', 'برای کاری که همین حالا در جریان است am/is/are + ing می‌آید.', 'It is happening right now, so use is + -ing.', 'Be quiet! The baby sleeps now.', 'Be quiet! The baby is sleeping now.', 'is sleeping', 'Look! It snows.', "Look! It's snowing.", 'is snowing'],
  ],
  agreement: [
    ['g1', 'در زمان حال، فعلِ he و she و it یک s می‌گیرد.', 'With he, she or it, the present verb takes -s.', 'She work in a hospital.', 'She works in a hospital.', 'works', 'My dad drink tea every morning.', 'My dad drinks tea every morning.', 'drinks'],
    ['g2', 'منفیِ he و she و it با doesn’t ساخته می‌شود نه don’t.', 'With he, she or it, use doesn\'t, not don\'t.', "He don't like coffee.", "He doesn't like coffee.", 'does not like', "My phone don't work.", "My phone doesn't work.", 'does not work'],
    ['g3', 'بعد از doesn’t فعل دیگر s نمی‌گیرد.', 'Doesn\'t already has the -s, so the verb stays in the base form.', "She doesn't likes fish.", "She doesn't like fish.", 'does not like', "He doesn't works here.", "He doesn't work here.", 'does not work'],
    ['g4', 'people جمع است و فعل جمع می‌گیرد.', 'People is plural.', 'People is friendly here.', 'People are friendly here.', 'people are', 'Many people thinks so.', 'Many people think so.', 'people think'],
    ['g5', 'everyone و everybody با فعل مفرد می‌آیند.', 'Everyone and everybody take a singular verb.', 'Everyone are ready.', 'Everyone is ready.', 'everyone is', 'Everybody know him.', 'Everybody knows him.', 'everybody knows'],
    ['g6', 'با اسم جمع there are می‌گوییم نه there is.', 'Use there are with a plural noun.', 'There is two pharmacies on this street.', 'There are two pharmacies on this street.', 'there are', 'There is many reasons.', 'There are many reasons.', 'there are'],
  ],
  prepositions: [
    ['p1', 'married با to می‌آید نه with.', 'We say married to, not married with.', 'She is married with a dentist.', 'She is married to a dentist.', 'married to', 'He got married with his classmate.', 'He got married to his classmate.', 'married to'],
    ['p2', 'depend با on می‌آید نه to.', 'We say depend on, not depend to.', 'It depends to the weather.', 'It depends on the weather.', 'depends on', 'The price depends to the size.', 'The price depends on the size.', 'depends on'],
    ['p3', 'برای مدت زمان for می‌آید و since برای نقطهٔ شروع است.', 'Use for with a length of time and since with a starting point.', "I've lived here since five years.", "I've lived here for five years.", 'for five years', "We've been waiting since two hours.", "We've been waiting for two hours.", 'for two hours'],
    ['p4', 'discuss مستقیم مفعول می‌گیرد و about نمی‌خواهد.', 'Discuss takes no about.', 'We discussed about the problem.', 'We discussed the problem.', 'discussed the', "Let's discuss about your plan.", "Let's discuss your plan.", 'discuss your'],
    ['p5', 'قبل از روز هفته و تاریخ on می‌آید.', 'Use on with days and dates.', 'The meeting is in Monday.', 'The meeting is on Monday.', 'on monday', 'The exam is in July 5th.', 'The exam is on July 5th.', 'on july'],
    ['p6', 'listen قبل از مفعول to می‌خواهد.', 'Listen needs to before the object.', 'I listen music every night.', 'I listen to music every night.', 'listen to music', 'Listen me carefully.', 'Listen to me carefully.', 'listen to me'],
  ],
  word_order: [
    ['o1', 'در سؤالِ داخل جمله، فاعل قبل از فعل می‌آید.', 'In a question inside a sentence, the subject comes before the verb.', 'Do you know where is the station?', 'Do you know where the station is?', 'where the station is', "I don't know what is his name.", "I don't know what his name is.", 'what his name is'],
    ['o2', 'always و usually قبل از فعل اصلی می‌آیند.', 'Always and usually go before the main verb.', 'I go always by bus.', 'I always go by bus.', 'always go', 'He drinks usually tea.', 'He usually drinks tea.', 'usually drinks'],
    ['o3', 'enough بعد از صفت می‌آید.', 'Enough goes after the adjective.', "He isn't enough old to drive.", "He isn't old enough to drive.", 'old enough', "The room isn't enough big.", "The room isn't big enough.", 'big enough'],
    ['o4', 'مفعول بلافاصله بعد از فعل می‌آید و very much یا very well آخر جمله.', 'The object comes right after the verb; very much and very well go at the end.', 'I like very much this song.', 'I like this song very much.', 'this song very much', 'She speaks very well English.', 'She speaks English very well.', 'english very well'],
    ['o5', 'صفت قبل از اسم می‌آید.', 'The adjective goes before the noun.', 'I bought a car red.', 'I bought a red car.', 'red car', "It's a story interesting.", "It's an interesting story.", 'interesting story'],
    ['o6', 'در فعل‌هایی مثل turn off، ضمیر وسط می‌آید.', 'With phrasal verbs like turn off, a pronoun goes in the middle.', 'Turn off it, please.', 'Turn it off, please.', 'turn it off', "I'll pick up you at six.", "I'll pick you up at six.", 'pick you up'],
  ],
  word_choice: [
    ['w1', 'با mistake فعل make می‌آید نه do.', 'We make a mistake; we don\'t do one.', 'I did a mistake.', 'I made a mistake.', 'made a mistake', "Don't do the same mistake again.", "Don't make the same mistake again.", 'make the same mistake'],
    ['w2', 'وقتی شنونده را نام می‌بری tell بگو؛ say مستقیم me نمی‌گیرد.', 'Use tell with a person; say can\'t take "me" directly.', 'He said me the truth.', 'He told me the truth.', 'told me', 'She said me to wait.', 'She told me to wait.', 'told me'],
    ['w3', 'agree خودش فعل است و am یا are نمی‌خواهد.', 'Agree is already a verb, so no am or are.', 'I am agree with you.', 'I agree with you.', 'i agree', 'Are you agree with me?', 'Do you agree with me?', 'do you agree'],
    ['w4', 'حس خودت با ed می‌آید؛ ing چیزی را توصیف می‌کند که آن حس را می‌سازد.', 'Use -ed for how you feel and -ing for the thing that causes it.', "I'm very interesting in history.", "I'm very interested in history.", 'interested in', 'I was so exciting about the trip.', 'I was so excited about the trip.', 'so excited'],
    ['w5', 'برای چراغ و دستگاه turn on و turn off می‌گوییم نه open و close.', 'We turn lights and devices on or off; we don\'t open or close them.', 'Open the light, please.', 'Turn on the light, please.', 'turn on the light|turn the light on', "Don't forget to close the TV.", "Don't forget to turn off the TV.", 'turn off the tv|turn the tv off'],
    ['w6', 'یاد دادن teach است و یاد گرفتن learn.', 'You teach someone; the student learns.', 'Can you learn me English?', 'Can you teach me English?', 'teach me', 'My father learned me to drive.', 'My father taught me to drive.', 'taught me'],
  ],
  plurals: [
    ['l1', 'جمعِ child می‌شود children.', 'The plural of child is children.', 'They have two childs.', 'They have two children.', 'two children', 'These childs are noisy.', 'These children are noisy.', 'these children'],
    ['l2', 'homework و information جمع بسته نمی‌شوند.', 'Homework and information are uncountable, so no -s.', 'I have a lot of homeworks.', 'I have a lot of homework.', 'homework', 'The informations were useful.', 'The information was useful.', 'information was'],
    ['l3', 'بعد از عددِ بیشتر از یک، اسم جمع می‌شود.', 'After a number above one, the noun is plural.', 'I bought three book.', 'I bought three books.', 'three books', 'She has two brother.', 'She has two brothers.', 'two brothers'],
    ['l4', 'وقتی عدد و واحد با هم صفت می‌شوند، واحد s نمی‌گیرد.', 'When number + unit works as an adjective, the unit has no -s.', "It's a ten-minutes walk.", "It's a ten-minute walk.", 'ten minute walk', 'She has a five-years-old son.', 'She has a five-year-old son.', 'five year old'],
    ['l5', 'بعد از one of اسم جمع می‌آید.', 'After one of, the noun is plural.', 'He is one of my best friend.', 'He is one of my best friends.', 'best friends', "It's one of the oldest city in Iran.", "It's one of the oldest cities in Iran.", 'oldest cities'],
    ['l6', 'many برای قابل شمارش و much برای غیرقابل شمارش است.', 'Many goes with countable nouns and much with uncountable ones.', 'How much books do you have?', 'How many books do you have?', 'how many books', "There isn't many time.", "There isn't much time.", 'much time'],
  ],
  verb_patterns: [
    ['v1', 'بعد از enjoy و finish فعل ing می‌گیرد.', 'After enjoy and finish, use -ing.', 'I enjoy to cook.', 'I enjoy cooking.', 'enjoy cooking', 'She finished to read the book.', 'She finished reading the book.', 'finished reading'],
    ['v2', 'الگوی want این است: want + شخص + to + فعل.', 'The pattern is want + person + to + verb.', 'I want that you help me.', 'I want you to help me.', 'want you to', 'She wants that I stay.', 'She wants me to stay.', 'wants me to'],
    ['v3', 'بعد از can و must فعل بدون to می‌آید.', 'After can and must, no to.', 'You must to call him.', 'You must call him.', 'must call', 'I can to swim.', 'I can swim.', 'can swim'],
    ['v4', 'بعد از make و let، فعل بدون to می‌آید.', 'After make or let + person, no to.', 'The movie made me to cry.', 'The movie made me cry.', 'made me cry', 'Let me to explain.', 'Let me explain.', 'let me explain'],
    ['v5', 'در look forward to، بعد از to فعل ing می‌گیرد.', 'In look forward to, "to" is a preposition, so use -ing.', "I'm looking forward to see you.", "I'm looking forward to seeing you.", 'forward to seeing', 'We look forward to hear from you.', 'We look forward to hearing from you.', 'forward to hearing'],
    ['v6', 'بعد از حرف اضافه مثل for و at فعل ing می‌گیرد.', 'After a preposition like for or at, use -ing.', 'Thank you for help me.', 'Thank you for helping me.', 'for helping', 'He is good at cook.', 'He is good at cooking.', 'at cooking'],
  ],
  conditionals: [
    ['c1', 'در شرطیِ آینده، بعد از if زمان حال می‌آید نه will.', 'After if, use the present for the future, not will.', "If it will rain, we'll stay home.", "If it rains, we'll stay home.", 'if it rains', "If I will see her, I'll tell her.", "If I see her, I'll tell her.", 'if i see her'],
    ['c2', 'در شرطیِ خیالی، بعد از if گذشته می‌آید نه would.', 'For an imaginary situation, use the past after if, not would.', "If I would have more time, I'd learn French.", "If I had more time, I'd learn French.", 'if i had more time', "If I would be rich, I'd travel all year.", "If I were rich, I'd travel all year.", 'if i were rich|if i was rich'],
    ['c3', 'برای نتیجه‌ای که در گذشته اتفاق نیفتاد would have + شکل سوم می‌آید.', 'For a past result that didn\'t happen, use would have + past participle.', 'If you had told me, I would help you yesterday.', 'If you had told me, I would have helped you yesterday.', 'would have helped', 'If we had left earlier, we would catch the train last night.', 'If we had left earlier, we would have caught the train last night.', 'would have caught'],
    ['c4', 'بعد از I wish برای آرزوی حال، فعل یک زمان عقب می‌رود.', 'After I wish, move the verb one step back: have becomes had, can becomes could.', 'I wish I have a car.', 'I wish I had a car.', 'wish i had', 'I wish I can speak French.', 'I wish I could speak French.', 'wish i could'],
    ['c5', 'وقتی بعد از if گذشتهٔ خیالی آمده، نتیجه would می‌گیرد نه will.', 'With an imaginary past form after if, the result takes would, not will.', 'If I had enough money, I will buy it.', 'If I had enough money, I would buy it.', 'would buy', 'If she lived closer, we will meet more often.', 'If she lived closer, we would meet more often.', 'would meet'],
    ['c6', 'نصیحت با If I were you همیشه با would ادامه پیدا می‌کند.', 'Advice with "If I were you" continues with would.', 'If I were you, I will take the job.', 'If I were you, I would take the job.', 'would take', "If I were you, I won't go.", "If I were you, I wouldn't go.", 'would not go'],
  ],
  questions: [
    ['q1', 'سؤال در زمان حال ساده do یا does می‌خواهد.', 'A present simple question needs do or does.', 'Where you live?', 'Where do you live?', 'where do you live', 'What time you wake up?', 'What time do you wake up?', 'do you wake up'],
    ['q2', 'بعد از did فعل به شکل ساده می‌آید.', 'After did, use the base form of the verb.', 'Did you went to the party?', 'Did you go to the party?', 'did you go', 'Did she called you?', 'Did she call you?', 'did she call'],
    ['q3', 'در سؤال، are و will قبل از فاعل می‌آیند.', 'In a question, are and will go before the subject.', 'Why you are sad?', 'Why are you sad?', 'why are you', 'When you will come?', 'When will you come?', 'when will you'],
    ['q4', 'برای اسم یا ظاهر چیزی What می‌پرسیم نه How.', 'Use what, not how, to ask for a name or what something is like.', 'How do you call this in English?', 'What do you call this in English?', 'what do you call', 'How does it look like?', 'What does it look like?', 'what does it look like'],
    ['q5', 'بعد از does فعل s نمی‌گیرد.', 'Does already has the -s, so the verb stays in the base form.', 'Does she works here?', 'Does she work here?', 'does she work', 'Does he has a car?', 'Does he have a car?', 'does he have'],
    ['q6', 'سؤالِ کوتاهِ آخر جمله باید با فعل خود جمله جور باشد.', 'The short question at the end must match the verb: you like, don\'t you?', "You like tea, isn't it?", "You like tea, don't you?", 'do not you', "He works here, isn't it?", "He works here, doesn't he?", 'does not he'],
  ],
  pronouns: [
    ['n1', 'برای زن herself و برای مرد himself می‌آید.', 'Use herself for a woman and himself for a man.', 'My mother hurt himself.', 'My mother hurt herself.', 'hurt herself', 'My brother taught herself to drive.', 'My brother taught himself to drive.', 'taught himself'],
    ['n2', 'جملهٔ انگلیسی فاعل می‌خواهد، حتی یک it خالی.', 'An English sentence needs a subject, even an empty "it".', 'Is very cold today.', "It's very cold today.", 'it is very cold', 'Is important to sleep well.', "It's important to sleep well.", 'it is important'],
    ['n3', 'فاعل یک بار گفته می‌شود؛ بعد از اسم ضمیر اضافه نکن.', 'Say the subject once; don\'t add a pronoun after it.', 'My friend he lives in Canada.', 'My friend lives in Canada.', 'my friend lives', 'This medicine it is expensive.', 'This medicine is expensive.', 'this medicine is'],
    ['n4', 'بعد از فعل و حرف اضافه me و them می‌آید نه I و they.', 'After a verb or preposition, use me and them, not I and they.', 'She called I last night.', 'She called me last night.', 'called me', 'This gift is for they.', 'This gift is for them.', 'for them'],
    ['n5', 'بعد از that و who دیگر ضمیرِ همان چیز را تکرار نکن.', 'That or who already stands for the object, so don\'t repeat it or him.', 'This is the book that I bought it.', 'This is the book that I bought.', 'the book that i bought|the book i bought', 'The man who I met him was kind.', 'The man who I met was kind.', 'i met was kind'],
    ['n6', 'قبل از اسم my و her می‌آید؛ mine و hers تنها می‌آیند.', 'My and her go before a noun; mine and hers stand alone.', 'This is mine car.', 'This is my car.', 'my car', 'That book is mine, not her.', 'That book is mine, not hers.', 'not hers'],
  ],
}

/** Exam grammar for the IELTS track: the mistakes that cost marks in essays, reports and Part 3 answers. */
const BANK_IELTS: Record<string, Row[]> = {
  articles: [
    ['ia1', 'وقتی دربارهٔ گروهی از آدم‌ها یا چیزها به‌طور کلی حرف می‌زنیم، جمعِ بدون the می‌آید.', 'For a group in general, use the plural without "the".', 'The teenagers all over the world use phones.', 'Teenagers all over the world use phones.', 'teenagers all over', 'The computers have changed the way people work since the 1980s.', 'Computers have changed the way people work since the 1980s.', 'computers have changed'],
    ['ia2', 'the + صفت یعنی همهٔ آن گروه: the elderly، the poor.', 'the + adjective means the whole group: the elderly, the poor.', 'Governments should help poor.', 'Governments should help the poor.', 'the poor', 'Hospitals must care for elderly.', 'Hospitals must care for the elderly.', 'the elderly'],
  ],
  agreement: [
    ['ig1', 'the number of فعل مفرد می‌گیرد.', '"The number of" takes a singular verb.', 'The number of cars have increased.', 'The number of cars has increased.', 'cars has increased', 'The number of visitors were low.', 'The number of visitors was low.', 'visitors was low'],
    ['ig2', 'فعل با فاعل اصلی جور می‌شود، نه با آخرین اسم قبل از فعل.', 'The verb agrees with the main subject, not with the nearest noun.', 'The cost of these projects are high.', 'The cost of these projects is high.', 'projects is high', 'The effects of climate change is serious.', 'The effects of climate change are serious.', 'change are serious'],
    ['ig3', 'one of + جمع، ولی فعل مفرد.', '"One of the ..." has a plural noun but a singular verb.', 'One of the main reasons are money.', 'One of the main reasons is money.', 'reasons is money', 'One of the biggest problems are pollution.', 'One of the biggest problems is pollution.', 'problems is pollution'],
  ],
  tense: [
    ['it1', 'برای بازهٔ گذشتهٔ تمام‌شده در نمودار، گذشتهٔ ساده می‌آید.', 'For a finished past period, use the simple past.', 'Sales have risen between 1990 and 2000.', 'Sales rose between 1990 and 2000.', 'sales rose', 'In 2005 the figure has reached 40%.', 'In 2005 the figure reached 40%.', 'figure reached'],
    ['it2', 'برای پیش‌بینی رسمی is expected to یا is projected to می‌آید.', 'For forecasts, use is expected to or is projected to.', 'The population is expecting to grow.', 'The population is expected to grow.', 'is expected to', 'The figure is projecting to fall.', 'The figure is projected to fall.', 'is projected to'],
    ['it3', 'کاری که قبل از یک کار گذشتهٔ دیگر تمام شده، had + شکل سوم می‌گیرد.', 'An action finished before another past action takes had + past participle.', 'By 2010, the number has doubled.', 'By 2010, the number had doubled.', 'had doubled', 'By the time help came, the fire has destroyed the building.', 'By the time help came, the fire had destroyed the building.', 'had destroyed'],
  ],
  word_order: [
    ['iw1', 'although و but را در یک جمله با هم نیاور.', 'Use although or but, not both.', 'Although it is expensive, but it is useful.', 'Although it is expensive, it is useful.', 'expensive it is useful', 'Although cars are fast, but they pollute the air.', 'Although cars are fast, they pollute the air.', 'fast they pollute'],
    ['iw2', 'بعد از despite اسم یا ing می‌آید نه جملهٔ کامل.', 'After despite use a noun or -ing, not a full clause.', 'Despite it was raining, the match continued.', 'Despite the rain, the match continued.', 'despite the rain|although it was raining|despite the fact that it was raining', 'Despite they had little money, they were happy.', 'Despite having little money, they were happy.', 'despite having|although they had|despite the fact that they had'],
    ['iw3', 'Not only در اول جمله فعل کمکی را جلوی فاعل می‌آورد.', 'After "Not only" at the start, the helper verb comes before the subject.', 'Not only it saves time, but it also saves money.', 'Not only does it save time, but it also saves money.', 'not only does it save|it not only saves', 'Not only they work hard, but they also study.', 'Not only do they work hard, but they also study.', 'not only do they work|they not only work'],
  ],
  prepositions: [
    ['ip1', 'an increase in + چیزی که زیاد شده.', 'We say an increase in something.', 'There was an increase of unemployment.', 'There was an increase in unemployment.', 'increase in', 'There was a fall of the birth rate.', 'There was a fall in the birth rate.', 'fall in'],
    ['ip2', 'اندازهٔ تغییر by می‌گیرد و مقصد تغییر to.', 'Use by for the size of the change and to for the final number.', 'It rose with 10%, from 20% to 30%.', 'It rose by 10 percentage points, from 20% to 30%.', 'rose by', 'Prices fell with a third.', 'Prices fell by a third.', 'fell by'],
    ['ip3', 'discuss حرف اضافه نمی‌گیرد.', 'Discuss takes no preposition.', 'This essay will discuss about both views.', 'This essay will discuss both views.', 'discuss both', 'We discussed about the problem.', 'We discussed the problem.', 'discussed the'],
  ],
  word_choice: [
    ['ic1', 'برای نظر خودت In my opinion می‌آید، نه According to me.', 'For your own view say "in my opinion", not "according to me".', 'According to me, school uniforms are useful.', 'In my opinion, school uniforms are useful.', 'in my opinion|in my view|i think|i believe', 'According to me, this is a bad idea.', 'In my view, this is a bad idea.', 'in my opinion|in my view|i think|i believe'],
    ['ic2', 'affect فعل است و effect اسم.', 'Affect is the verb and effect is the noun.', 'Pollution has a serious affect on health.', 'Pollution has a serious effect on health.', 'serious effect', 'Noise effects our sleep.', 'Noise affects our sleep.', 'affects our'],
  ],
  plurals: [
    ['il1', 'research و evidence و knowledge جمع بسته نمی‌شوند.', 'Research, evidence and knowledge are uncountable, so no -s.', 'Many researches show this link.', 'Much research shows this link.', 'much research|many studies|a lot of research', 'There are many evidences for this.', 'There is a lot of evidence for this.', 'a lot of evidence|much evidence|plenty of evidence'],
    ['il2', 'fewer برای قابل شمارش و less برای غیرقابل شمارش است.', 'Use fewer with countable nouns and less with uncountable ones.', 'There should be less cars in cities.', 'There should be fewer cars in cities.', 'fewer cars', 'We should use fewer water.', 'We should use less water.', 'less water'],
  ],
  verb_patterns: [
    ['iv1', 'prevent + کسی + from + فعل ing.', 'The pattern is prevent + someone + from + -ing.', 'The law prevents people to smoke indoors.', 'The law prevents people from smoking indoors.', 'from smoking', 'High prices prevent students to study abroad.', 'High prices prevent students from studying abroad.', 'from studying'],
    ['iv2', 'بعد از lead to و contribute to اسم یا ing می‌آید.', 'After lead to and contribute to, use a noun or -ing.', 'This can lead to lose your job.', 'This can lead to losing your job.', 'to losing', 'Trees contribute to make cities cooler.', 'Trees contribute to making cities cooler.', 'to making'],
  ],
  pronouns: [
    ['in1', 'whose برای مالکیت است؛ which its نداریم.', 'Use whose for possession, not which its.', 'It is a country which its economy is growing.', 'It is a country whose economy is growing.', 'whose economy', 'They helped students which their parents were poor.', 'They helped students whose parents were poor.', 'whose parents'],
  ],
}

const toRules = (bank: Record<string, Row[]>): Rule[] => Object.entries(bank).flatMap(([cat, rows]) => rows.map(([id, ruleFa, whyEn, w1, r1, f1, w2, r2, f2]) => ({
  id, cat, ruleFa, whyEn, pairs: [{ wrong: w1, right: r1, fix: f1 }, { wrong: w2, right: r2, fix: f2 }] as [Pair, Pair],
})))

export const RULES = toRules(BANK)
export const RULES_IELTS = toRules(BANK_IELTS)
export const rulesFor = (t: Track) => (t === 'ielts' ? RULES_IELTS : RULES)
