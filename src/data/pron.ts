// Pronunciation content aimed at the errors that most hurt how easily Persian speakers are understood.

export interface PairSet { id: string; titleFa: string; tipFa: string; pairs: [string, string][] }

export const PAIRS: PairSet[] = [
  {
    id: 'wv', titleFa: 'w در برابر v', tipFa: 'برای v دندان‌های بالا روی لب پایین. برای w لب‌ها گرد و جلو، بدون تماس دندان. فارسی w جدا ندارد و معمولاً هر دو «و» گفته می‌شوند.',
    pairs: [['vest', 'west'], ['vine', 'wine'], ['vet', 'wet'], ['verse', 'worse'], ['veil', 'whale'], ['vow', 'wow']],
  },
  {
    id: 'th', titleFa: 'صدای th', tipFa: 'نوک زبان کمی بین دندان‌ها و هوا را بیرون بده. th بی‌صدا (think) را «س» یا «ت» نگو، th باصدا (this) را «ز» یا «د» نگو.',
    pairs: [['think', 'sink'], ['thick', 'sick'], ['path', 'pass'], ['three', 'tree'], ['they', 'day'], ['then', 'den']],
  },
  {
    id: 'vowels', titleFa: 'واکه کوتاه و بلند', tipFa: 'ship کوتاه و شل است، sheep بلند و کشیده با لب‌های کشیده. full کوتاه، fool بلند.',
    pairs: [['ship', 'sheep'], ['sit', 'seat'], ['full', 'fool'], ['pull', 'pool'], ['live', 'leave'], ['fill', 'feel']],
  },
  {
    id: 'ae', titleFa: 'æ ، ʌ و e', tipFa: 'cap با دهان باز و فک پایین (æ)، cup کوتاه و وسط دهان (ʌ)، bed بسته‌تر از bad.',
    pairs: [['cap', 'cup'], ['bad', 'bed'], ['hat', 'hut'], ['man', 'men'], ['dad', 'dead'], ['cat', 'cut']],
  },
]

export interface StressWord { word: string; syl: string[]; stress: number; fa: string; track?: 'ielts' }

// American pronunciation; primary stress index into syl.
export const STRESS: StressWord[] = [
  { word: 'pharmacist', syl: ['phar', 'ma', 'cist'], stress: 0, fa: 'داروساز' },
  { word: 'prescription', syl: ['pre', 'scrip', 'tion'], stress: 1, fa: 'نسخه' },
  { word: 'analgesic', syl: ['an', 'al', 'ge', 'sic'], stress: 2, fa: 'مسکن' },
  { word: 'hypertension', syl: ['hy', 'per', 'ten', 'sion'], stress: 2, fa: 'فشار خون بالا' },
  { word: 'pharmaceutical', syl: ['phar', 'ma', 'ceu', 'ti', 'cal'], stress: 2, fa: 'دارویی' },
  { word: 'antibiotic', syl: ['an', 'ti', 'bi', 'ot', 'ic'], stress: 3, fa: 'آنتی‌بیوتیک' },
  { word: 'diabetes', syl: ['di', 'a', 'be', 'tes'], stress: 2, fa: 'دیابت' },
  { word: 'medication', syl: ['med', 'i', 'ca', 'tion'], stress: 2, fa: 'دارو' },
  { word: 'allergic', syl: ['al', 'ler', 'gic'], stress: 1, fa: 'حساسیت‌دار' },
  { word: 'inflammation', syl: ['in', 'flam', 'ma', 'tion'], stress: 2, fa: 'التهاب' },
  { word: 'contraindicated', syl: ['con', 'tra', 'in', 'di', 'cat', 'ed'], stress: 2, fa: 'منع مصرف دارد' },
  { word: 'acetaminophen', syl: ['a', 'ce', 'ta', 'min', 'o', 'phen'], stress: 3, fa: 'استامینوفن' },
  { word: 'ibuprofen', syl: ['i', 'bu', 'pro', 'fen'], stress: 2, fa: 'ایبوپروفن' },
  { word: 'cardiology', syl: ['car', 'di', 'ol', 'o', 'gy'], stress: 2, fa: 'قلب‌شناسی' },
  { word: 'pharmacy', syl: ['phar', 'ma', 'cy'], stress: 0, fa: 'داروخانه' },
  { word: 'adherence', syl: ['ad', 'her', 'ence'], stress: 1, fa: 'پایبندی به درمان' },
  { word: 'dosage', syl: ['do', 'sage'], stress: 0, fa: 'مقدار مصرف' },
  { word: 'chemistry', syl: ['chem', 'is', 'try'], stress: 0, fa: 'شیمی' },
  { word: 'development', syl: ['de', 'vel', 'op', 'ment'], stress: 1, fa: 'توسعه', track: 'ielts' },
  { word: 'economy', syl: ['e', 'con', 'o', 'my'], stress: 1, fa: 'اقتصاد', track: 'ielts' },
  { word: 'environment', syl: ['en', 'vi', 'ron', 'ment'], stress: 1, fa: 'محیط زیست', track: 'ielts' },
  { word: 'environmental', syl: ['en', 'vi', 'ron', 'men', 'tal'], stress: 3, fa: 'زیست‌محیطی', track: 'ielts' },
  { word: 'technology', syl: ['tech', 'nol', 'o', 'gy'], stress: 1, fa: 'فناوری', track: 'ielts' },
  { word: 'technological', syl: ['tech', 'no', 'log', 'i', 'cal'], stress: 2, fa: 'فناورانه', track: 'ielts' },
  { word: 'economic', syl: ['e', 'co', 'nom', 'ic'], stress: 2, fa: 'اقتصادی', track: 'ielts' },
  { word: 'photograph', syl: ['pho', 'to', 'graph'], stress: 0, fa: 'عکس', track: 'ielts' },
  { word: 'photography', syl: ['pho', 'tog', 'ra', 'phy'], stress: 1, fa: 'عکاسی', track: 'ielts' },
  { word: 'education', syl: ['ed', 'u', 'ca', 'tion'], stress: 2, fa: 'آموزش', track: 'ielts' },
  { word: 'necessary', syl: ['nec', 'es', 'sar', 'y'], stress: 0, fa: 'لازم', track: 'ielts' },
  { word: 'advantage', syl: ['ad', 'van', 'tage'], stress: 1, fa: 'مزیت', track: 'ielts' },
  { word: 'advantageous', syl: ['ad', 'van', 'ta', 'geous'], stress: 2, fa: 'سودمند', track: 'ielts' },
  { word: 'alternative', syl: ['al', 'ter', 'na', 'tive'], stress: 1, fa: 'جایگزین', track: 'ielts' },
  { word: 'significant', syl: ['sig', 'nif', 'i', 'cant'], stress: 1, fa: 'قابل توجه', track: 'ielts' },
  { word: 'responsibility', syl: ['re', 'spon', 'si', 'bil', 'i', 'ty'], stress: 3, fa: 'مسئولیت', track: 'ielts' },
]

export const CLUSTERS: { word: string; tipFa: string }[] = [
  { word: 'strong', tipFa: 'نگو «اِسترانگ». s را مستقیم شروع کن.' },
  { word: 'spray', tipFa: 'بدون «اِ» اول: sprei.' },
  { word: 'screening', tipFa: 'skr یک‌باره، بدون واکه بین s و k.' },
  { word: 'strep throat', tipFa: 'دو خوشه پشت سر هم: str و θr.' },
  { word: 'sprain', tipFa: 'spr بدون «اِ».' },
  { word: 'script', tipFa: 'آخرش pt را کامل ببند.' },
  { word: 'splint', tipFa: 'spl یکجا.' },
  { word: 'stomach', tipFa: 'ستاماک، نه «اِستوماخ».' },
  { word: 'specialist', tipFa: 'sp بدون «اِ»، تکیه روی spe.' },
  { word: 'texts', tipFa: 'آخرش ksts: سخت است، آرام شروع کن.' },
]

export interface ShadowLine { text: string; fa: string; tag: 'daily' | 'ielts' | 'pharmacy' }

export const SHADOW: ShadowLine[] = [
  { text: 'Could you tell me a little bit about yourself?', fa: 'می‌توانی کمی درباره خودت بگویی؟', tag: 'ielts' },
  { text: "I'm in my fourth year of pharmacy at the University of Tehran.", fa: 'سال چهارم داروسازی دانشگاه تهران هستم.', tag: 'ielts' },
  { text: 'To be honest, I find it quite challenging, but really rewarding.', fa: 'راستش سخت است، ولی واقعاً ارزشش را دارد.', tag: 'ielts' },
  { text: "That's an interesting question. Let me think about it for a second.", fa: 'سؤال جالبی است. بگذار یک لحظه فکر کنم.', tag: 'ielts' },
  { text: 'On the one hand it saves time; on the other hand, it can be expensive.', fa: 'از یک طرف وقت را صرفه‌جویی می‌کند، از طرف دیگر می‌تواند گران باشد.', tag: 'ielts' },
  { text: 'I would argue that the benefits far outweigh the drawbacks.', fa: 'به نظر من فایده‌ها خیلی بیشتر از ضررهاست.', tag: 'ielts' },
  { text: 'It largely depends on how well the policy is put into practice.', fa: 'بیشتر به این بستگی دارد که سیاست چقدر خوب اجرا شود.', tag: 'ielts' },
  { text: "If I had to choose, I'd probably go for something more challenging.", fa: 'اگر مجبور به انتخاب بودم، احتمالاً چیز سخت‌تری را انتخاب می‌کردم.', tag: 'ielts' },
  { text: "The place I'd like to talk about is a small town where I spent most of my childhood.", fa: 'جایی که می‌خواهم درباره‌اش حرف بزنم شهر کوچکی است که بیشتر کودکی‌ام آنجا گذشت.', tag: 'ielts' },
  { text: 'Younger people tend to be more open to change than previous generations were.', fa: 'جوان‌ترها معمولاً بیشتر از نسل‌های قبل پذیرای تغییرند.', tag: 'ielts' },
  { text: 'Had it not been for my teacher, I would never have chosen this subject.', fa: 'اگر معلمم نبود، هرگز این رشته را انتخاب نمی‌کردم.', tag: 'ielts' },
  { text: 'Take one tablet twice a day, with food.', fa: 'روزی دو بار یک قرص، همراه غذا.', tag: 'pharmacy' },
  { text: 'This medicine might make you feel a bit drowsy, so avoid driving.', fa: 'این دارو ممکن است کمی خواب‌آلودت کند، پس رانندگی نکن.', tag: 'pharmacy' },
  { text: 'Do you have any allergies, or are you taking any other medications?', fa: 'حساسیت داری یا داروی دیگری مصرف می‌کنی؟', tag: 'pharmacy' },
  { text: "Please finish the whole course, even if you're feeling better.", fa: 'لطفاً دوره را کامل کن، حتی اگر حالت بهتر شد.', tag: 'pharmacy' },
  { text: 'If the symptoms get worse, please see your doctor straight away.', fa: 'اگر علائم بدتر شد، فوراً به پزشکت مراجعه کن.', tag: 'pharmacy' },
  { text: "I'm calling about a possible interaction between two of the patient's drugs.", fa: 'درباره تداخل احتمالی بین دو داروی بیمار تماس می‌گیرم.', tag: 'pharmacy' },
  { text: 'Can I get a medium iced coffee with oat milk, please?', fa: 'یک قهوهٔ سرد متوسط با شیر جو می‌خواهم، لطفاً.', tag: 'daily' },
  { text: "Hey, sorry I'm late. Traffic was a nightmare.", fa: 'سلام، ببخشید دیر کردم. ترافیک وحشتناک بود.', tag: 'daily' },
  { text: "Do you want to grab a bite after work?", fa: 'بعد از کار برویم چیزی بخوریم؟', tag: 'daily' },
  { text: "Let me check with my roommate and get back to you.", fa: 'بگذار با هم‌خانه‌ام چک کنم و خبرت می‌کنم.', tag: 'daily' },
  { text: "What I'm trying to say is that it depends on the situation.", fa: 'منظورم این است که به شرایط بستگی دارد.', tag: 'daily' },
  { text: "I've been meaning to ask you about that for a while.", fa: 'مدتی است می‌خواستم این را از تو بپرسم.', tag: 'daily' },
  { text: 'It was a lot harder than I thought it would be.', fa: 'خیلی سخت‌تر از چیزی بود که فکر می‌کردم.', tag: 'daily' },
  { text: "I'd rather stay in tonight, if that's okay with you.", fa: 'ترجیح می‌دهم امشب خانه بمانم، اگر برایت اشکالی ندارد.', tag: 'daily' },
]
