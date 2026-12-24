import type { ReadingText } from './types'

/** Short texts you would really meet while living in the U.S.: messages, labels, notices, reviews. All written for this app. */
export const READING_DAILY: ReadingText[] = [
  {
    id: 'dr-roommate', track: 'daily', level: 'A2', icon: '💬', title: 'Roommate group chat', fa: 'گروه هم‌خانه‌ها', minutes: 4,
    paras: [
      'Jess: Hey guys, quick heads-up. The landlord is stopping by Thursday around 10 to look at the leak under the sink.',
      "Marcus: Ugh, I'm slammed on Thursday. Can someone else be home?",
      "Jess: I've got work till noon. Dani?",
      "Dani: I can swing it. My first class isn't until 1. Do I need to do anything?",
      "Jess: Just let him in and show him the kitchen. Oh, and can somebody take out the trash before then? It's starting to smell.",
      "Marcus: My bad, that was my turn. I'll do it tonight. Also, rent's due Friday. Venmo me your share by Thursday night, please. It's $640 each this month because the electric bill was higher.",
      "Dani: Got it. Wait, why is electricity so high?",
      "Marcus: Somebody keeps leaving the AC on all day 👀",
      "Dani: ...okay, guilty. I'll turn it off when I leave from now on.",
    ],
    gloss: [['heads-up', 'خبر دادن از قبل'], ['stop by', 'سر زدن'], ['leak', 'نشتی آب'], ['slammed', 'خیلی شلوغ (خودمانی)'], ['I can swing it', 'می‌توانم جورش کنم'], ['take out the trash', 'آشغال را بیرون گذاشتن'], ['my bad', 'تقصیر من بود'], ['due', 'موعدش'], ['Venmo', 'اپ انتقال پول در آمریکا'], ['guilty', 'کار من بوده']],
    groups: [
      { t: 'mc', items: [
        { q: 'Who will be home when the landlord comes?', o: ['Dani', 'Jess', 'Marcus', 'Nobody'], w: 'Dani می‌گوید «I can swing it»، یعنی می‌توانم جورش کنم.' },
        { q: '"I\'m slammed on Thursday" means:', o: ["I'm very busy on Thursday.", "I'm sick on Thursday.", "I'm free on Thursday.", "I'm angry about Thursday."], w: 'slammed یعنی سرم خیلی شلوغ است.' },
        { q: 'Why is the rent payment higher this month?', o: ['The electric bill went up.', 'The landlord raised the rent.', 'They fixed the sink.', 'A roommate moved out.'], w: '«because the electric bill was higher».' },
        { q: 'What does "guilty" mean here?', o: ['Yes, it was me.', 'I will call the police.', 'I am sorry for you.', 'I am not sure.'], w: 'اعتراف شوخی‌وار: کار من بوده.' },
      ] },
      { t: 'tf', items: [
        { q: 'Marcus will take out the trash tonight.', a: 'T', w: '«I\'ll do it tonight».' },
        { q: 'They have to pay Marcus by Friday night.', a: 'F', w: 'تا پنجشنبه شب؛ جمعه موعد اجاره است.' },
      ] },
    ],
  },
  {
    id: 'dr-label', track: 'daily', level: 'B1', icon: '💊', title: 'A prescription label and leaflet', fa: 'برچسب نسخه', minutes: 5,
    paras: [
      'GREENWAY PHARMACY · 214 Oak Street · Rx# 7730412',
      'AMOXICILLIN 500 MG CAPSULES. Take one capsule by mouth three times a day for 10 days. Qty: 30. Refills: 0.',
      'Finish all of this medication unless your prescriber tells you to stop, even if you feel better after a few days. You may take it with or without food. If it upsets your stomach, take it with a meal or snack.',
      "If you miss a dose, take it as soon as you remember. If it's almost time for your next dose, skip the missed one and go back to your regular schedule. Do not double up.",
      'Do not take this medication if you have ever had an allergic reaction to penicillin. Call 911 right away if you have trouble breathing or swelling of the face, lips, or throat.',
      'Common side effects include nausea and mild diarrhea. Contact your doctor if diarrhea is severe, watery, or bloody, or if your symptoms have not improved after the full course.',
      'Questions? Ask your pharmacist. We\'re open Mon–Fri 8 a.m.–9 p.m., Sat 9–6, closed Sunday.',
    ],
    gloss: [['by mouth', 'خوراکی'], ['qty', 'تعداد (quantity)'], ['refill', 'تمدید نسخه'], ['prescriber', 'تجویزکننده'], ['upset your stomach', 'معده را به هم ریختن'], ['skip', 'رد کردن، نخوردن'], ['double up', 'دو برابر خوردن'], ['swelling', 'ورم'], ['nausea', 'تهوع'], ['severe', 'شدید'], ['course', 'دورهٔ درمان']],
    groups: [
      { t: 'mc', items: [
        { q: 'The patient feels fine on day 5. What should they do?', o: ['Keep taking it until day 10.', 'Stop taking it.', 'Take half the dose.', 'Get a refill.'], w: '«Finish all of this medication… even if you feel better».' },
        { q: '"Do not double up" means:', o: ["Don't take two doses at once.", "Don't take it twice a day.", "Don't share it.", "Don't buy a second box."], w: 'برای جبران، دو دوز با هم نخور.' },
        { q: 'Which symptom needs an emergency call?', o: ['swelling of the throat', 'mild nausea', 'an upset stomach', 'mild diarrhea'], w: 'ورم گلو و تنگی نفس: ۹۱۱.' },
      ] },
      { t: 'gap', max: 2, items: [
        { q: 'People who are allergic to ___ must not take it.', a: ['penicillin'], w: '«an allergic reaction to penicillin».' },
        { q: 'If it upsets your stomach, take it with a ___ or snack.', a: ['meal'], w: '«with a meal or snack».' },
      ] },
      { t: 'tf', items: [
        { q: 'The patient can get the same medicine again without a new prescription.', a: 'F', w: 'Refills: 0 یعنی تمدید ندارد.' },
        { q: 'The pharmacy is open on Saturday evening at 8.', a: 'F', w: 'شنبه ۹ تا ۶.' },
      ] },
    ],
  },
  {
    id: 'dr-review', track: 'daily', level: 'B1', icon: '⭐', title: 'Two reviews of the same diner', fa: 'دو نظر دربارهٔ یک رستوران', minutes: 5,
    paras: [
      '★★★★★ "Hidden gem!" — Been coming here since I moved to the neighborhood last fall, and it never disappoints. The pancakes are huge, the coffee keeps coming, and Rosa at the counter remembers everyone\'s name. Yes, there\'s a line on weekends, but it moves fast. Brunch for two ran us about $32 before tip, which is a steal around here. Cash or card, no problem.',
      '★★☆☆☆ "Overhyped" — We\'d heard great things, so we drove 40 minutes to check it out on a Sunday. Big mistake. We waited an hour for a table, and when our food finally showed up, my eggs were cold. To be fair, the waitress apologized and took them off the bill, and my husband loved his burger. But it was so loud we could barely hear each other. I might give it another shot on a weekday, but I wouldn\'t go out of my way for it.',
      'Response from the owner — Hi Karen, thanks for the honest feedback, and I\'m really sorry about your eggs. Sundays between 10 and 1 are our craziest hours. If you come in before 9 or any day during the week, you\'ll walk right in. Next time, ask for me and coffee\'s on the house. — Tony',
    ],
    gloss: [['hidden gem', 'گنج پنهان، جای خوبِ ناشناخته'], ['never disappoints', 'همیشه عالی است'], ['ran us about', 'برایمان حدود … شد'], ['a steal', 'مفت، خیلی ارزان'], ['overhyped', 'بیش از حد تعریف‌شده'], ['to be fair', 'انصافاً'], ['give it another shot', 'یک شانس دیگر دادن'], ['go out of my way', 'به خودم زحمت بدهم'], ['on the house', 'مهمان رستوران، رایگان']],
    groups: [
      { t: 'mc', items: [
        { q: '"$32 is a steal" means:', o: ["It's a very good price.", "It's too expensive.", 'Someone stole money.', 'The price is wrong.'], w: 'a steal یعنی خیلی ارزان.' },
        { q: 'What did the second customer like?', o: ['how the waitress handled the problem', 'the short wait', 'the quiet atmosphere', 'the drive'], w: '«To be fair, the waitress apologized and took them off the bill».' },
        { q: 'What does Tony offer?', o: ['free coffee', 'a free meal', 'a discount', 'a reserved table on Sunday'], w: 'on the house یعنی رایگان.' },
        { q: 'When is the best time to avoid a wait?', o: ['before 9 or on a weekday', 'Sunday at noon', 'between 10 and 1', 'Saturday brunch'], w: 'Tony می‌گوید «before 9 or any day during the week».' },
      ] },
      { t: 'tf', items: [
        { q: 'The second customer will definitely never go back.', a: 'F', w: '«I might give it another shot».' },
        { q: 'The first customer lives nearby.', a: 'T', w: '«since I moved to the neighborhood».' },
      ] },
    ],
  },
  {
    id: 'dr-lease', track: 'daily', level: 'B1', icon: '🏠', title: 'Email from an apartment manager', fa: 'ایمیل مدیر ساختمان', minutes: 6,
    paras: [
      'Subject: Your application for Unit 3B',
      'Hi Reza,',
      'Good news! Your application for the one-bedroom at 88 Maple Avenue has been approved. To hold the apartment, please sign the lease and pay the security deposit by Friday, May 9. If we don\'t hear from you by then, we\'ll have to offer it to the next person on the list.',
      'Here\'s what you need to know. Rent is $1,450 a month, due on the first. There\'s a five-day grace period, and after that a $75 late fee kicks in. Water and trash are included, but you\'ll need to set up electricity and internet in your own name. The security deposit is one month\'s rent, and you\'ll get it back within 30 days of moving out as long as there\'s no damage beyond normal wear and tear.',
      'The lease runs for 12 months. If you need to break it early, you have to give 60 days\' written notice and pay a fee equal to one month\'s rent. Cats are welcome with a one-time $200 fee, but unfortunately we don\'t allow dogs.',
      'You can pick up your keys any time after 10 a.m. on June 1. Please bring a photo ID. Before you unpack, take pictures of any scratches or stains and email them to me, so you won\'t be charged for them later.',
      'Feel free to reach out if anything is unclear.',
      'Best,\nMonica Hale\nProperty Manager',
    ],
    gloss: [['lease', 'قرارداد اجاره'], ['security deposit', 'ودیعه'], ['hold the apartment', 'نگه داشتن خانه برای تو'], ['grace period', 'مهلت بدون جریمه'], ['kick in', 'شروع به اعمال شدن'], ['wear and tear', 'فرسودگی معمول'], ['break the lease', 'فسخ زودهنگام'], ['written notice', 'اطلاع کتبی'], ['stain', 'لکه'], ['reach out', 'تماس گرفتن']],
    groups: [
      { t: 'mc', items: [
        { q: 'What must Reza do by May 9?', o: ['sign the lease and pay the deposit', 'move in', 'pay 12 months of rent', 'pick up the keys'], w: '«sign the lease and pay the security deposit by Friday, May 9».' },
        { q: 'Reza pays rent on the 4th. What happens?', o: ['Nothing. He is still on time.', 'He pays a $75 fee.', 'He loses his deposit.', 'He has to leave.'], w: '«a five-day grace period».' },
        { q: 'Which cost is included in the rent?', o: ['water', 'electricity', 'internet', 'a pet fee'], w: '«Water and trash are included».' },
        { q: 'Why should Reza take pictures?', o: ['to avoid paying for old damage', 'to advertise the apartment', 'to show his friends', 'to get a photo ID'], w: '«so you won\'t be charged for them later».' },
      ] },
      { t: 'gap', max: 2, items: [
        { q: "To leave early, he must give 60 days' written ___.", a: ['notice'], w: '«60 days\' written notice».' },
        { q: 'He can have a ___ but not a dog.', a: ['cat'], w: '«Cats are welcome… we don\'t allow dogs».' },
      ] },
    ],
  },
  {
    id: 'dr-job', track: 'daily', level: 'B1', icon: '🧑‍⚕️', title: 'Pharmacy technician job ad', fa: 'آگهی استخدام داروخانه', minutes: 5,
    paras: [
      'PHARMACY TECHNICIAN (part-time) — Riverside Drug, Portland, OR',
      "We're a busy, family-owned pharmacy looking for a friendly, detail-oriented person to join our team. You'll be the first face our customers see, so people skills matter just as much as accuracy.",
      "What you'll do: greet customers and take in prescriptions; count and label medications under the pharmacist's supervision; call insurance companies when a claim is denied; restock shelves and keep the counter tidy.",
      "What we're looking for: a high school diploma or equivalent; a current Oregon technician license, or willingness to get one before you start; comfort with computers; ability to stand for long periods and lift up to 30 pounds. Spanish or Farsi is a plus, but not required.",
      'Hours and pay: 20–25 hours a week, including every other Saturday. $19–$23 an hour, depending on experience. Paid training, an employee discount, and flexible scheduling for students.',
      "To apply, email your resume and a few lines about yourself to jobs@riversidedrug.example. No phone calls, please. We'll get back to you within two weeks.",
    ],
    gloss: [['detail-oriented', 'دقیق و ریزبین'], ['people skills', 'مهارت ارتباط با مردم'], ['supervision', 'نظارت'], ['claim is denied', 'بیمه قبول نکرده'], ['restock', 'پر کردن دوبارهٔ قفسه‌ها'], ['willingness', 'تمایل'], ['a plus', 'امتیاز مثبت'], ['every other Saturday', 'یک شنبه در میان'], ['resume', 'رزومه'], ['get back to you', 'جواب دادن']],
    groups: [
      { t: 'mc', items: [
        { q: '"Farsi is a plus" means:', o: ['It helps, but you can apply without it.', 'You must speak Farsi.', 'You will be paid more per hour.', 'They teach Farsi.'], w: '«a plus, but not required».' },
        { q: 'How often will this person work on Saturdays?', o: ['twice a month', 'every week', 'never', 'once a year'], w: 'every other Saturday: یک هفته در میان.' },
        { q: 'How should you apply?', o: ['by email', 'by phone', 'in person', 'on a website form'], w: '«No phone calls, please».' },
      ] },
      { t: 'tf', items: [
        { q: 'You need a license before you send your application.', a: 'F', w: 'کافی است قبل از شروع کار بگیری.' },
        { q: 'The technician works without a pharmacist.', a: 'F', w: '«under the pharmacist\'s supervision».' },
        { q: 'The job offers health insurance.', a: 'N', w: 'در آگهی حرفی از بیمهٔ درمانی کارمند نیست.' },
      ] },
    ],
  },
  {
    id: 'dr-return', track: 'daily', level: 'A2', icon: '📦', title: 'Return policy and delivery texts', fa: 'مرجوعی و پیام پستچی', minutes: 4,
    paras: [
      'Text, 9:12 a.m. — Your package is out for delivery and should arrive today between 2 and 6 p.m. A signature is required.',
      "Text, 4:47 p.m. — Sorry we missed you! We'll try again tomorrow. Want to pick it up instead? Your package will be at the Elm Street location after 7 p.m. Bring this message and a valid ID.",
      "RETURNS MADE EASY. Not in love with it? Send it back within 30 days for a full refund. Items must be unworn, with the tags still on. Just print the prepaid label from your account, tape it to the box, and drop it off at any post office. Refunds go back to your original payment method and usually show up within 5 to 7 business days.",
      'Past 30 days? You can still exchange your item or get store credit for up to 90 days. Clearance items are final sale and can\'t be returned or exchanged.',
    ],
    gloss: [['out for delivery', 'در راه تحویل'], ['signature', 'امضا'], ['valid ID', 'کارت شناسایی معتبر'], ['refund', 'پس دادن پول'], ['tag', 'برچسب لباس'], ['prepaid label', 'برچسب پستی از قبل پرداخت‌شده'], ['drop off', 'تحویل دادن'], ['business days', 'روز کاری'], ['store credit', 'اعتبار خرید از فروشگاه'], ['clearance / final sale', 'حراج نهایی بدون پس‌گرفتن']],
    groups: [
      { t: 'mc', items: [
        { q: "Why wasn't the package delivered?", o: ['Nobody was home to sign for it.', 'The address was wrong.', 'It was lost.', 'It was too heavy.'], w: '«A signature is required» و «Sorry we missed you».' },
        { q: 'You bought shoes 60 days ago and never wore them. What can you get?', o: ['store credit', 'a full refund', 'nothing', 'cash'], w: 'بعد از ۳۰ روز تا ۹۰ روز: تعویض یا اعتبار فروشگاه.' },
        { q: 'A clearance jacket is too small. What can you do?', o: ['Nothing. You must keep it.', 'Exchange it.', 'Get a refund in 30 days.', 'Get store credit.'], w: 'final sale یعنی نه پس می‌گیرند نه عوض می‌کنند.' },
      ] },
      { t: 'gap', max: 2, items: [
        { q: 'To pick up the package you need the message and a valid ___.', a: ['ID'], w: '«a valid ID».' },
        { q: 'Returned clothes must still have the ___ on.', a: ['tags', 'tag'], w: '«with the tags still on».' },
      ] },
    ],
  },
  {
    id: 'dr-advice', track: 'daily', level: 'B2', icon: '🙋', title: 'Advice column: the coworker who won’t stop talking', fa: 'ستون مشاوره: همکار پرحرف', minutes: 6,
    paras: [
      "Dear Ellie, I sit next to a really sweet guy at work who will not stop talking. He tells me about his weekend, his dog, his fantasy football team, you name it. I've tried putting in headphones, but he just waves until I take them out. I'm falling behind, and last week I had to stay late twice to catch up. I don't want to hurt his feelings, and I definitely don't want to go to our boss over something this small. How do I get him to take the hint? — Drowning in Small Talk",
      "Dear Drowning, Here's the thing about hints: the people who need them most are the ones who never pick up on them. Headphones feel like a clear message to you, but to him they're just something in your ears. You're going to have to use actual words. The good news is that it doesn't have to be a big deal.",
      'Next time he starts, smile and say something like, "I want to hear about this, but I\'m on a deadline. Can we catch up at lunch?" Notice what that does. It turns down the timing, not the person. Then, and this part matters, follow through. Actually have lunch with him once in a while. A lot of chatty people are simply lonely, and ten minutes of real attention often does more than ten polite brush-offs.',
      "If he keeps it up after two or three tries, be a little more direct: \"I've noticed I have a hard time getting back on track after we talk, so I'm going to keep my mornings quiet from now on.\" It's hard to argue with that, because it's about how you work rather than what he's doing wrong. And if even that falls flat, asking to switch desks isn't going behind his back. You don't have to give a reason beyond needing a quieter spot.",
    ],
    gloss: [['you name it', 'هر چی فکرش را بکنی'], ['fall behind', 'عقب افتادن'], ['catch up', 'جبران کردن / گپ زدن و باخبر شدن'], ['take the hint', 'منظور را گرفتن'], ['pick up on', 'متوجه شدن'], ['turn down', 'رد کردن'], ['follow through', 'به حرف عمل کردن'], ['brush-off', 'دست به سر کردن'], ['get back on track', 'به کار برگشتن'], ['fall flat', 'جواب ندادن'], ['go behind his back', 'پشت سرش کاری کردن']],
    groups: [
      { t: 'mc', items: [
        { q: "What's the writer's main problem?", o: ["She can't get her work done.", 'She hates her coworker.', 'Her boss is angry.', 'Her headphones are broken.'], w: '«I\'m falling behind… I had to stay late twice».' },
        { q: 'Why does Ellie say hints won\'t work?', o: ["Some people don't notice them.", 'They are rude.', 'They hurt people more.', 'He will tell the boss.'], w: '«the people who need them most… never pick up on them».' },
        { q: 'What does "follow through" mean here?', o: ['Really have lunch with him.', 'Walk behind him.', 'Repeat the sentence.', 'Finish the work.'], w: 'به حرفت عمل کن: گاهی واقعاً با او ناهار بخور.' },
        { q: 'The more direct sentence works because it', o: ["talks about her needs, not his faults.", 'makes him feel guilty.', 'comes from the boss.', 'is funny.'], w: '«it\'s about how you work rather than what he\'s doing wrong».' },
      ] },
      { t: 'tf', items: [
        { q: 'Ellie thinks asking for a new desk would be dishonest.', a: 'F', w: '«isn\'t going behind his back».' },
        { q: 'Ellie suggests that the coworker may be lonely.', a: 'T', w: '«A lot of chatty people are simply lonely».' },
      ] },
    ],
  },
  {
    id: 'dr-clinic', track: 'daily', level: 'B2', icon: '🏥', title: 'Urgent care or the ER?', fa: 'درمانگاه فوری یا اورژانس؟', minutes: 6,
    paras: [
      "It's Saturday night, you've cut your hand making dinner, and your doctor's office is closed. Where do you go? In the U.S., the answer can make a difference of hours, and of hundreds of dollars.",
      "Urgent care clinics handle problems that can't wait a few days but aren't life-threatening: minor cuts, sprains, ear infections, a bad sore throat, a mild fever. You don't need an appointment, most are open evenings and weekends, and they'll usually see you within an hour or so. If you have insurance, you'll pay a copay, often somewhere around the price of a nice dinner.",
      'The emergency room is for emergencies: chest pain, trouble breathing, signs of a stroke, heavy bleeding that won\'t stop, a serious head injury. The ER never closes and can\'t turn you away because you can\'t pay, but it will send you a bill, and that bill can be shocking. Patients aren\'t seen in the order they arrive, either. A nurse decides who is sickest, which is why someone with a twisted ankle may sit there half the night.',
      "Not sure? Many insurance plans have a free nurse line on the back of the card. Pharmacists are another good place to start. They can't stitch up a cut, but they can tell you whether that rash needs a doctor or just a tube of cream, and it won't cost you a dime.",
      "One rule beats all the others, though. If you think it might be life-threatening, don't drive yourself and don't stop to compare prices. Call 911.",
    ],
    gloss: [['life-threatening', 'خطرناک برای جان'], ['sprain', 'پیچ‌خوردگی'], ['copay', 'سهم بیمار از هزینه'], ['turn away', 'راه ندادن'], ['stroke', 'سکتهٔ مغزی'], ['twisted ankle', 'مچ پای پیچ‌خورده'], ['stitch up', 'بخیه زدن'], ['rash', 'جوش و قرمزی پوست'], ["won't cost you a dime", 'یک قِران هم خرج ندارد']],
    groups: [
      { t: 'mc', items: [
        { q: 'Which problem is right for urgent care?', o: ['an ear infection', 'chest pain', 'signs of a stroke', 'a serious head injury'], w: 'در فهرست بند ۲ آمده.' },
        { q: 'Why might someone with a twisted ankle wait a long time in the ER?', o: ['Sicker patients go first.', "They don't have insurance.", 'The ER is closed at night.', 'They came late.'], w: '«A nurse decides who is sickest».' },
        { q: '"It won\'t cost you a dime" means:', o: ["It's free.", 'It costs ten cents.', "It's expensive.", 'You pay later.'], w: 'یعنی رایگان است.' },
      ] },
      { t: 'tf', items: [
        { q: 'The ER can refuse patients who have no money.', a: 'F', w: '«can\'t turn you away because you can\'t pay».' },
        { q: 'You need an appointment for urgent care.', a: 'F', w: '«You don\'t need an appointment».' },
        { q: 'All urgent care clinics are open 24 hours.', a: 'F', w: '«most are open evenings and weekends»؛ فقط ER همیشه باز است.' },
      ] },
    ],
  },
]
