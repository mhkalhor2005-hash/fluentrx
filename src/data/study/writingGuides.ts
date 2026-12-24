import type { Guide } from './types'

/** How to write: structure and what the examiner looks for. IELTS facts follow the public band descriptors on ielts.org. */
export const GUIDES: Guide[] = [
  {
    id: 'g-score', track: 'ielts', icon: '🎯', fa: 'نمره چطور داده می‌شود',
    parts: [
      { h: 'دو تسک، ۶۰ دقیقه', p: 'تسک ۱: حداقل ۱۵۰ کلمه، حدود ۲۰ دقیقه. تسک ۲: حداقل ۲۵۰ کلمه، حدود ۴۰ دقیقه. وزن تسک ۲ دو برابر تسک ۱ است؛ پس اگر وقت کم آوردی، تسک ۲ نباید نیمه بماند.' },
      { h: 'چهار معیار، هر کدام ۲۵٪', p: '۱) جواب دادن به سؤال (Task Achievement / Response). ۲) انسجام و پیوستگی (Coherence and Cohesion). ۳) واژگان (Lexical Resource). ۴) دامنه و دقت گرامر (Grammatical Range and Accuracy). گرامر عالی فقط یک چهارم نمره است؛ اگر جواب سؤال را ندهی نمره بالا نمی‌رود.' },
      { h: 'فرق باند ۶ و ۷', p: 'باند ۶: به بخش‌های اصلی سؤال جواب داده‌ای ولی بعضی ایده‌ها خوب باز نشده، و خطا داری ولی متن فهمیده می‌شود. باند ۷: موضع روشن و پرورانده از اول تا آخر، ترتیب منطقی، چند واژهٔ کم‌کاربردتر که درست به کار رفته، و تنوع جمله‌های مرکب با خطای کم.' },
      { h: 'چیزی که نمره را پایین می‌آورد', p: 'نوشتن کمتر از حد کلمه، جمله‌های حفظی و کلیشه‌ای، کپی کردن جملهٔ سؤال، حرف کلی بدون مثال، و خارج شدن از موضوع.' },
    ],
  },
  {
    id: 'g-t2', track: 'ielts', icon: '🏗️', fa: 'تسک ۲: اسکلت چهار پاراگرافی',
    parts: [
      { h: '۱) مقدمه: دو یا سه جمله', p: 'جملهٔ اول: موضوع سؤال را با کلمه‌های خودت بازنویسی کن. جملهٔ دوم: جوابت را مستقیم بگو. در مقدمه مثال و توضیح نیاور.', ex: [['Many cities are now closing their centres to private cars. In my view, this is a positive step, provided that public transport is improved first.', 'خیلی از شهرها حالا مرکزشان را به روی ماشین شخصی می‌بندند. به نظر من این گام مثبتی است، به شرطی که اول حمل‌ونقل عمومی بهتر شود.']] },
      { h: '۲ و ۳) دو پاراگراف بدنه: هر کدام یک ایدهٔ اصلی', p: 'ترتیب هر پاراگراف: ایده در یک جمله ← چرا؟ ← یعنی چه یا چطور؟ ← مثال مشخص ← نتیجه. یک ایدهٔ خوب‌بازشده از سه ایدهٔ نصفه بهتر است.' , ex: [['The main benefit is cleaner air. Cars produce a large share of the pollution in city centres, and residents breathe it all day. When traffic is removed, breathing problems tend to fall, particularly among children. For this reason, the policy can be seen as an investment in public health.', 'فایدهٔ اصلی هوای پاک‌تر است ← چرا ← نتیجه برای مردم ← جمع‌بندی پاراگراف']] },
      { h: '۴) نتیجه: یک یا دو جمله', p: 'جوابت را با کلمه‌های دیگر تکرار کن. ایدهٔ تازه نیاور. In conclusion کافی است.', ex: [['In conclusion, although car-free centres may be inconvenient at first, I believe the gains for health outweigh this cost.', 'در پایان، هرچند مرکز شهر بدون ماشین شاید اول دردسر داشته باشد، به نظر من سودش برای سلامت بیشتر از هزینه‌اش است.']] },
      { h: 'تقسیم ۴۰ دقیقه', p: '۵ دقیقه فکر و طرح (نوع سؤال، موضع، دو ایده، دو مثال)، ۳۰ دقیقه نوشتن، ۵ دقیقه بازبینی: s سوم شخص، a/the، زمان فعل، ویرگول.' },
    ],
  },
  {
    id: 'g-types', track: 'ielts', icon: '🧩', fa: 'تسک ۲: پنج نوع سؤال',
    parts: [
      { h: 'نظر: To what extent do you agree or disagree?', p: 'یک موضع بگیر و تا آخر نگهش دار. بدنهٔ ۱: دلیل اول. بدنهٔ ۲: دلیل دوم (یا پذیرفتن نکته‌ای از طرف مقابل و جواب دادن به آن). موافقت نسبی هم قبول است، به شرط اینکه روشن باشد با چه چیزی موافقی.', ex: [['While I accept that…, I believe that…', 'با اینکه می‌پذیرم …، معتقدم …']] },
      { h: 'هر دو دیدگاه: Discuss both views and give your own opinion', p: 'بدنهٔ ۱: چرا گروه اول این را می‌گویند. بدنهٔ ۲: چرا گروه دوم. نظر خودت هم لازم است: هم در مقدمه، هم در نتیجه. اگر نظر ندهی، بخشی از سؤال بی‌جواب مانده.', ex: [['Those who support this idea argue that…', 'طرفداران این ایده می‌گویند …']] },
      { h: 'مزایا و معایب: Do the advantages outweigh the disadvantages?', p: 'outweigh یعنی باید بگویی کدام سنگین‌تر است. بدنهٔ ۱: طرف ضعیف‌تر. بدنهٔ ۲: طرف قوی‌تر با توضیح بیشتر.', ex: [['The benefits clearly outweigh the drawbacks.', 'فایده‌ها به‌روشنی بیشتر از ضررهاست.']] },
      { h: 'مشکل و راه‌حل: What are the causes? What can be done?', p: 'بدنهٔ ۱: یک یا دو علت. بدنهٔ ۲: راه‌حل‌هایی که دقیقاً به همان علت‌ها جواب می‌دهند، و بگو چه کسی باید انجامش دهد.', ex: [['One effective solution would be to…', 'یک راه‌حل مؤثر این است که …']] },
      { h: 'دو سؤال مستقیم: Why…? Is this positive or negative?', p: 'هر سؤال یک پاراگراف. در مقدمه به هر دو جواب کوتاه بده.', ex: [['This is largely due to…, and I consider it a positive development.', 'این بیشتر به خاطر … است و آن را تحول مثبتی می‌دانم.']] },
    ],
  },
  {
    id: 'g-t1', track: 'ielts', icon: '📊', fa: 'تسک ۱: گزارش نمودار',
    parts: [
      { h: 'ساختار چهار بخشی', p: '۱) مقدمه: یک جمله، بازنویسی عنوان نمودار. ۲) نمای کلی (Overview): دو جمله دربارهٔ مهم‌ترین الگو، بدون عدد. ۳ و ۴) دو پاراگراف جزئیات با عدد و مقایسه. نتیجه‌گیری و نظر شخصی لازم نیست.' },
      { h: 'Overview مهم‌ترین پاراگراف است', p: 'در توصیف رسمی نمره‌ها، باند ۷ «نمای کلی روشن» می‌خواهد. بپرس: کلاً بالا رفت یا پایین؟ کدام بیشترین و کدام کمترین بود؟ چه چیزی برعکس بقیه بود؟', ex: [['Overall, coffee became more popular over the period, while tea declined. By the end, coffee was the most common drink in all four countries.', 'به طور کلی، قهوه در این دوره محبوب‌تر شد و چای کم شد. در پایان، قهوه در هر چهار کشور رایج‌ترین نوشیدنی بود.']] },
      { h: 'انتخاب کن، فهرست نکن', p: 'همهٔ عددها را ننویس. بیشترین، کمترین، بزرگ‌ترین تغییر و نقطه‌های برخورد را بگو و چیزهای مشابه را گروه کن.' },
      { h: 'دلیل نیاور', p: 'نگو «چون مردم پولدار شدند». فقط چیزی را گزارش کن که در نمودار هست.' },
      { h: 'زمان فعل', p: 'سال‌های گذشته: گذشتهٔ ساده. پیش‌بینی: is expected to / is projected to. فرایند: حال سادهٔ مجهول. بدون زمان: حال ساده.' },
    ],
  },
  {
    id: 'g-t1types', track: 'ielts', icon: '🗂️', fa: 'تسک ۱: هر نمودار یک روش',
    parts: [
      { h: 'نمودار خطی', p: 'روند را بگو: شروع، تغییر اصلی، پایان. خط‌هایی را که رفتار مشابه دارند با هم بیاور.', ex: [['The figure rose steadily from 10% to 35%, overtaking buses in 2010.', 'این رقم به طور پیوسته از ۱۰٪ به ۳۵٪ رسید و در ۲۰۱۰ از اتوبوس جلو زد.']] },
      { h: 'نمودار میله‌ای و جدول', p: 'مقایسه مهم‌تر از روند است: بیشترین، کمترین، چند برابر.', ex: [['Germans spent almost twice as much on housing as Spaniards.', 'آلمانی‌ها تقریباً دو برابر اسپانیایی‌ها خرج مسکن کردند.']] },
      { h: 'نمودار دایره‌ای', p: 'از سهم حرف بزن: a third, a quarter, the majority, make up, account for.', ex: [['Heating accounted for just over a third of energy use.', 'گرمایش کمی بیشتر از یک سوم مصرف انرژی را تشکیل می‌داد.']] },
      { h: 'فرایند', p: 'در نمای کلی بگو چند مرحله دارد و از کجا تا کجاست. بعد مرحله‌ها را با مجهول و First, then, after that, once, finally توضیح بده.', ex: [['Once the beans have been dried, they are packed into sacks.', 'وقتی دانه‌ها خشک شدند، در گونی بسته‌بندی می‌شوند.']] },
      { h: 'نقشه', p: 'تغییر اصلی را در نمای کلی بگو، بعد منطقه به منطقه. was replaced by, was converted into, was built to the north of.', ex: [['The car park was replaced by a public garden.', 'پارکینگ جایش را به یک باغ عمومی داد.']] },
    ],
  },
  {
    id: 'g-cohesion', track: 'ielts', icon: '🧵', fa: 'انسجام و واژگان',
    parts: [
      { h: 'رابط کمتر، ارتباط بیشتر', p: 'شروع هر جمله با Moreover و Furthermore مکانیکی دیده می‌شود. از ضمیر، this + اسم، و کلمه‌های هم‌خانواده برای وصل کردن استفاده کن.', ex: [['Rents have doubled in ten years. This increase has pushed young families out of the centre.', 'اجاره‌ها در ده سال دو برابر شده. این افزایش خانواده‌های جوان را از مرکز بیرون رانده.']] },
      { h: 'هم‌آیی، نه کلمهٔ قلنبه', p: 'واژهٔ سختی که غلط به کار رود نمره را کم می‌کند. ترکیب‌های طبیعی یاد بگیر: pose a threat, raise awareness, meet demand, play a vital role.' },
      { h: 'بازنویسی', p: 'کلمه‌های سؤال را عوض کن ولی معنی را نه: young people → teenagers فرق دارد! بهتر است ساختار جمله را عوض کنی.', ex: [['Some people think children should start school early. → There is a view that formal education ought to begin at a younger age.', 'بازنویسی با تغییر ساختار و واژه']] },
      { h: 'لحن رسمی', p: 'در مقاله: do not به جای don’t، many به جای lots of، children به جای kids، و بدون علامت تعجب.' },
    ],
  },
  {
    id: 'g-check', track: 'ielts', icon: '✅', fa: 'چک‌لیست پنج دقیقهٔ آخر',
    parts: [
      { h: 'محتوا', p: 'به همهٔ بخش‌های سؤال جواب دادم؟ موضعم در مقدمه و نتیجه یکی است؟ هر پاراگراف یک ایدهٔ اصلی دارد؟ مثال دارم؟' },
      { h: 'خطاهای رایج فارسی‌زبان‌ها', p: 'a و the جا افتاده؛ s سوم شخص (he go)؛ جمع نبستن (many problem)؛ although … but با هم؛ according to me؛ چسباندن دو جمله با ویرگول؛ discuss about؛ people is؛ informations.' },
      { h: 'ظاهر', p: 'پاراگراف‌ها از هم جدا باشند، هر جمله با حرف بزرگ شروع شود، و تعداد کلمه بیشتر از حداقل باشد. ۲۶۰ تا ۲۹۰ کلمه برای تسک ۲ و ۱۶۰ تا ۱۹۰ برای تسک ۱ کافی است.' },
    ],
  },
  {
    id: 'g-email', track: 'daily', icon: '📧', fa: 'ایمیل آمریکایی',
    parts: [
      { h: 'شروع', p: 'Hi + اسم کوچک برای بیشتر ایمیل‌های کاری کافی است. برای استاد یا کسی که نمی‌شناسی: Dear Professor Lee / Dear Ms. Carter. به جای Dear Sir اسم طرف را پیدا کن.', ex: [['Hi Monica, I hope you’re doing well.', 'سلام مونیکا، امیدوارم خوب باشی.']] },
      { h: 'همان اول برو سر اصل مطلب', p: 'آمریکایی‌ها دلیل ایمیل را در جملهٔ اول می‌خواهند.', ex: [['I’m writing to ask about the one-bedroom on Maple Avenue.', 'برای پرسیدن دربارهٔ آپارتمان یک‌خوابهٔ خیابان مِیپل می‌نویسم.']] },
      { h: 'درخواست مؤدبانه', p: 'Could you…? / Would it be possible to…? / I was wondering if…', ex: [['Would it be possible to move our meeting to Thursday?', 'ممکن است جلسه‌مان را به پنجشنبه بیندازیم؟']] },
      { h: 'پایان', p: 'یک جملهٔ کوتاه و امضا: Thanks so much, / Best, / Best regards,', ex: [['Let me know if you need anything else. Thanks! Best, Reza', 'اگر چیز دیگری لازم است خبر بده. ممنون! رضا']] },
    ],
  },
  {
    id: 'g-text', track: 'daily', icon: '📱', fa: 'پیام و چت',
    parts: [
      { h: 'کوتاه و گرم', p: 'پیام لازم نیست با سلام و احوال‌پرسی طولانی شروع شود. Hey! و بعد حرفت.', ex: [['Hey! Running 10 min late, sorry!', 'سلام! ده دقیقه دیر می‌رسم، ببخشید!']] },
      { h: 'نرم کردن', p: 'جملهٔ خیلی کوتاه و نقطهٔ آخر ممکن است سرد دیده شود. Sounds good! از Ok. گرم‌تر است.', ex: [['No worries at all!', 'اصلاً مشکلی نیست!'], ['Sounds good, see you then!', 'خوبه، پس می‌بینمت!']] },
      { h: 'نه گفتن', p: 'تشکر + دلیل کوتاه + پیشنهاد دیگر.', ex: [['Aw, I’d love to, but I’m working that night. How about Sunday?', 'خیلی دوست داشتم، ولی آن شب سر کارم. یکشنبه چطور؟']] },
      { h: 'مخفف‌ها را بشناس', p: 'omw در راهم، brb الان برمی‌گردم، lmk خبرم کن، tbh راستش، np خواهش می‌کنم، ttyl بعداً حرف می‌زنیم. در محیط کار کمتر به کار ببر.' },
    ],
  },
  {
    id: 'g-tone', track: 'daily', icon: '🎚️', fa: 'لحن: رسمی یا خودمانی؟',
    parts: [
      { h: 'سه سطح برای یک حرف', p: 'دوست: Can you send me that? همکار: Could you send me that when you get a chance? رسمی: I’d appreciate it if you could send me the document.' },
      { h: 'گله کردن بدون دعوا', p: 'واقعیت + اثرش + چیزی که می‌خواهی. حمله نکن.', ex: [['The heat has been out since Monday, and it’s getting really cold. Could you send someone today?', 'گرمایش از دوشنبه قطع است و خیلی سرد شده. می‌شود امروز کسی را بفرستید؟']] },
      { h: 'اشتباه‌های ترجمه‌ای', p: '«خسته نباشید» معادل مستقیم ندارد؛ بگو Thanks for all your hard work. «قابلی ندارد» می‌شود It was nothing یا No problem. Dear را برای دوست در پیام به کار نبر.' },
    ],
  },
]
