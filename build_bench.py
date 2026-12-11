import json,csv,unicodedata as u,collections, pathlib
P=pathlib.Path(__file__).parent
N=lambda s:u.normalize('NFC',s)
records=[]
def t(spec):
    pairs=[x.split('~',1) for x in spec.split('+')]; assert all(len(x)==2 for x in pairs),spec
    seg=[dict(surface=N(a),gloss=b) for a,b in pairs]; return dict(word=N(''.join(s['surface'] for s in seg)),segments=seg)
def family(group,domain,split,items,build,note=''):
    assert len(items)==10,(group,len(items))
    for item in items:
        specs,tr,*extra=build(item)
        tokens=[t(s) for s in specs.split()]; inp=' '.join(x['word'] for x in tokens)+('?' if tr.endswith('?') else '।')
        records.append(dict(id=f'BCIG-{len(records)+1:04}',split=split,group=group,phenomenon=domain,source='Original constructed Bengali example; machine-assisted draft, 2026-12-11',input=inp,translation=tr,ipa=None,context=extra[0] if extra else '',reviewStatus='draft',reviewNotes=note,tokens=tokens))
def L(s): return [tuple(x.split('|')) for x in s.split(';')]
# Each family is a distinct construction, ten authored lexical variants. English free translations are drafts.
D='nominal_case'
family('C01-vowel-noun-genitive',D,'dev',L('মা|mother;বাবা|father;দাদা|elder_brother;দিদি|elder_sister;কাকা|uncle;মামা|uncle;পিসি|aunt;মাসি|aunt;ঠাকুমা|grandmother;দাদু|grandfather'),lambda x:(f'{x[0]}~{x[1]}+র~GEN চিঠি~letter এল~come.PST.3',f'The letter from the {x[1].replace("_"," ")} arrived.'))
family('C02-genitive-pronoun',D,'train',L('আমা|1SG|my;তোমা|2|your;তা|3SG|his/her;তাঁ|3.HON|his/her;আমাদে|1PL|our;তোমাদে|2PL|your;তাদে|3PL|their;আপনা|2.HON|your;তো|2.FAM|your;ও|3SG|his/her'),lambda x:(f'{x[0]}~{x[1]}+র~GEN নাম~name লেখ~write+া~VN আছে~exist.PRS.3',f'{x[2].capitalize()} name is written down.'),'Review pronominal stem allomorphs and resultative লেখা.')
family('C03-animate-object',D,'train',L('শিশু|child;বন্ধু|friend;শিক্ষক|teacher;ছাত্র|student;ডাক্তার|doctor;চালক|driver;মালী|gardener;কবি|poet;গায়ক|singer;পুলিশ|police_officer'),lambda x:(f'আমি~1SG {x[0]}~{x[1]}+কে~OBJ ডাক~call+লাম~PST.1',f'I called the {x[1].replace("_"," ")}.'))
family('C04-consonant-noun-genitive',D,'test',L('গাছ|tree;নদ|river;পুকুর|pond;বন|forest;শহর|city;গ্রাম|village;দেশ|country;মাঠ|field;পাহাড়|mountain;সমুদ্র|sea'),lambda x:(f'{x[0]}~{x[1]}+ের~GEN ছবি~picture আঁক~draw+ো~IMP.2',f'Draw a picture of the {x[1]}.'))
family('C05-locative-location',D,'test',L('ঘর|room;বন|forest;মাঠ|field;দোকান|shop;বাগান|garden;শহর|city;গ্রাম|village;স্কুল|school;বন্দর|port;হাসপাতাল|hospital'),lambda x:(f'{x[0]}~{x[1]}+ে~LOC অনেক~many লোক~person আছে~exist.PRS.3',f'There are many people in the {x[1]}.'))
D='classifier_number'
family('N01-postnominal-singular-classifier',D,'dev',L('বই|book;ঘর|room;কলম|pen;খাতা|notebook;দরজা|door;জানালা|window;চেয়ার|chair;টেবিল|table;বাক্স|box;ব্যাগ|bag'),lambda x:(f'{x[0]}~{x[1]}+টা~CLF নতুন~new',f'The {x[1]} is new.'))
family('N02-numeral-ti',D,'train',L('এক|one;দু|two;তিন|three;চার|four;পাঁচ|five;ছয়|six;সাত|seven;আট|eight;নয়|nine;দশ|ten'),lambda x:(f'{x[0]}~{x[1]}+টি~CLF চিঠি~letter এস~come+েছে~PRF.3',f'{x[1].capitalize()} letter'+(' has' if x[1]=='one' else 's have')+' arrived.'))
family('N03-human-numeral-classifier',D,'train',L('এক|one;দু|two;তিন|three;চার|four;পাঁচ|five;ছয়|six;সাত|seven;আট|eight;নয়|nine;দশ|ten'),lambda x:(f'{x[0]}~{x[1]}+জন~CLF যাত্রী~passenger অপেক্ষা~wait কর~do+ছে~PRS.PROG.3',f'{x[1].capitalize()} passenger'+(' is' if x[1]=='one' else 's are')+' waiting.'))
family('N04-human-plural-ra',D,'train',L('ছেলে|boy;মেয়ে|girl;শিক্ষক|teacher;ছাত্র|student;শিশু|child;ডাক্তার|doctor;কর্মী|worker;কবি|poet;চাষি|farmer;পাঠক|reader'),lambda x:(f'{x[0]}~{x[1]}+রা~PL সভা~meeting+য়~LOC এল~come.PST.3',f'The {x[1]} group came to the meeting.'))
family('N05-postnominal-plural-classifier',D,'test',L('ফুল|flower;ফল|fruit;পাতা|leaf;জুতো|shoe;জামা|shirt;থালা|plate;কাপ|cup;গ্লাস|glass;চাবি|key;খেলনা|toy'),lambda x:(f'{x[0]}~{x[1]}+গুলো~CLF.PL সরি~move+য়ে~CVB রাখ~keep+ো~IMP.2',f'Put the {x[1]} items aside.'),'Review plural-classifier convention and causative stem সরি.')
D='finite_verbal'
family('F01-present-first-person',D,'dev',L('পড়|read|বই~book;লিখ|write|চিঠি~letter;দেখ|see|ছবি~picture;শুন|hear|গান~song;কর|do|কাজ~work;কিন|buy|ফল~fruit;রাখ|keep|কলম~pen;শিখ|learn|ভাষা~language;জান|know|উত্তর~answer;বল|say|সত্য~truth'),lambda x:(f'আমি~1SG {x[2]} {x[0]}~{x[1]}+ি~PRS.1',f'I {x[1]} {x[2].split("~")[1]}.'))
family('F02-past-third-person',D,'train',L('খুল|open|দরজা~door;লিখ|write|নাম~name;দেখ|see|ছবি~picture;পড়|read|গল্প~story;শুন|hear|খবর~news;ধর|catch|মাছ~fish;তুল|lift|ব্যাগ~bag;রাখ|keep|খাতা~notebook;বল|say|কথা~word;কর|do|কাজ~work'),lambda x:(f'সে~3SG {x[2]} {x[0]}~{x[1]}+ল~PST.3',f'He/she {dict(open="opened",write="wrote",see="saw",read="read",hear="heard",catch="caught",lift="lifted",keep="kept",say="said",do="did")[x[1]]} the {x[2].split("~")[1]}.'))
family('F03-progressive-first-person',D,'train',L('কর|do|কাজ~work;পড়|read|খবর~news;লিখ|write|গল্প~story;দেখ|see|খেলা~game;শুন|hear|গান~song;ধর|catch|মাছ~fish;তুল|lift|বাক্স~box;রাখ|keep|জিনিস~thing;শিখ|learn|বাংলা~Bangla;কিন|buy|সবজি~vegetable'),lambda x:(f'আমরা~1PL {x[2]} {x[0]}~{x[1]}+ছি~PRS.PROG.1',f'We are {dict(do="doing",read="reading",write="writing",see="watching",hear="listening to",catch="catching",lift="lifting",keep="putting away",learn="learning",buy="buying")[x[1]]} {x[2].split("~")[1]}.'))
family('F04-future-first-person',D,'train',L('কর|do|রান্না~cooking;পড়|read|কবিতা~poem;লিখ|write|ঠিকানা~address;দেখ|see|নাটক~play;শুন|hear|বক্তৃতা~lecture;ধর|catch|বাস~bus;তুল|lift|ছবি~picture;রাখ|keep|টাকা~money;শিখ|learn|অঙ্ক~arithmetic;কিন|buy|চাল~rice'),lambda x:(f'আমি~1SG আগামীকাল~tomorrow {x[2]} {x[0]}~{x[1]}+ব~FUT.1',f'I will {"take" if x[2].startswith("ছবি") else x[1]} {x[2].split("~")[1]} tomorrow.'))
family('F05-past-honorific',D,'test',L('কর|do|পরীক্ষা~test;পড়|read|প্রবন্ধ~article;লিখ|write|উত্তর~answer;দেখ|see|রোগী~patient;শুন|hear|অভিযোগ~complaint;ধর|catch|ট্রেন~train;তুল|lift|প্রশ্ন~question;রাখ|keep|প্রস্তাব~proposal;শিখ|learn|জাপানি~Japanese;কিন|buy|ওষুধ~medicine'),lambda x:(f'তিনি~3.HON গতকাল~yesterday {x[2]} {x[0]}~{x[1]}+লেন~PST.HON',f'He/she {dict(do="did",read="read",write="wrote",see="saw",hear="heard",catch="caught",lift="raised",keep="put forward",learn="learned",buy="bought")[x[1]]} the {x[2].split("~")[1]} yesterday.'))
D='nonfinite_verbal'
# Contrast within one group; no pair across partitions.
family('V01-finite-converb-minimal-pairs',D,'dev',[(a,b,c,k) for a,b,c in L('কর|do|কাজ~work;পড়|read|বই~book;বল|say|কথা~word;দেখ|see|ছবি~picture;রাখ|keep|খাতা~notebook') for k in [0,1]],lambda x:(f'সে~3SG {x[2]} {x[0]}~{x[1]}+ে~'+('CVB চুপ~quiet কর~do+ল~PST.3' if x[3] else 'PRS.3'),f'He/she {("falls silent after "+dict(do="working",read="reading",say="speaking",see="seeing",keep="putting the notebook away")[x[1]]) if x[3] else dict(do="works",read="reads",say="speaks",see="looks",keep="keeps notebooks")[x[1]]}.'))
family('V02-infinitive-ability',D,'train',L('লিখ|write;পড়|read;বল|speak;শুন|hear;হাঁট|walk;দৌড়|run;নাচ|dance;হাস|laugh;বস|sit;উঠ|rise'),lambda x:(f'শিশু~child {x[0]}~{x[1]}+তে~INF পার~be_able+ে~PRS.3',f'The child can {x[1]}.'))
family('V03-conditional-le',D,'train',L('পড়|read;লিখ|write;বল|speak;শুন|listen;হাঁট|walk;দৌড়|run;নাচ|dance;হাস|laugh;বস|sit;উঠ|rise'),lambda x:(f'তুমি~2 {x[0]}~{x[1]}+লে~COND আমি~1SG খুশি~happy হ~become+ব~FUT.1',f'If you {x[1]}, I will be happy.'))
family('V04-purpose-infinitive-motion',D,'test',L('পড়|read;লিখ|write;শিখ|learn;খেল|play;দেখ|see;শুন|listen;হাঁট|walk;দৌড়|run;বস|sit;নাচ|dance'),lambda x:(f'আমরা~1PL {x[0]}~{x[1]}+তে~INF গেলাম~go.PST.1',f'We went to {x[1]}.'))
family('V05-converb-instrument-manner',D,'test',L('দুই|two|হাত~hand;এক|one|হাত~hand;চার|four|আঙুল~finger;দু|two|আঙুল~finger;তিন|three|আঙুল~finger;এক|one|আঙুল~finger;পাঁচ|five|আঙুল~finger;ছয়|six|আঙুল~finger;সাত|seven|আঙুল~finger;আট|eight|আঙুল~finger'),lambda x:(f'সে~3SG {x[0]}~{x[1]} {x[2]} ব্যাগ~bag ধর~catch+ে~CVB দাঁড়ি~stand+য়ে~CVB রইল~remain.PST.3',f'He/she stood holding the bag with {x[1]} {x[2].split("~")[1]}'+('' if x[1]=='one' else 's')+'.'),'Review serial converb structure and stem দাঁড়ি.')
D='complex_predicate'
family('X01-noun-do',D,'dev',L('সাহায্য|help;বিশ্বাস|trust;চেষ্টা|attempt;অভিযোগ|complaint;প্রশ্ন|question;প্রতিবাদ|protest;আলোচনা|discussion;অনুরোধ|request;সম্মান|respect;পরীক্ষা|test'),lambda x:(f'তারা~3PL {x[0]}~{x[1]} কর~do+ল~PST.3',f'They engaged in {x[1]}.'))
family('X02-noun-give',D,'train',L('উত্তর|answer;পরামর্শ|advice;অনুমতি|permission;সম্মতি|consent;প্রতিশ্রুতি|promise;নির্দেশ|instruction;সাক্ষ্য|testimony;খবর|news;বিবৃতি|statement;ব্যাখ্যা|explanation'),lambda x:(f'তিনি~3.HON {x[0]}~{x[1]} দিলেন~give.PST.HON',f'He/she gave {x[1]}.'))
family('X03-noun-take',D,'train',L('সিদ্ধান্ত|decision;বিশ্রাম|rest;শপথ|oath;দায়িত্ব|responsibility;বিদায়|leave;আশ্রয়|shelter;উদ্যোগ|initiative;ঝুঁকি|risk;ছুটি|leave;শিক্ষা|lesson'),lambda x:(f'আমরা~1PL {x[0]}~{x[1]} নিলাম~take.PST.1',f'We took {x[1]}.'))
family('X04-converb-vector-finish',D,'test',L('চিঠি~letter|লিখ|write|writing the letter;বই~book|পড়|read|reading the book;ছবি~picture|এঁক|draw|drawing the picture;দরজা~door|খুল|open|opening the door;ব্যাগ~bag|তুল|lift|lifting the bag;খবর~news|শুন|hear|hearing the news;কবিতা~poem|বল|recite|reciting the poem;ঘর~room|মুছ|wipe|wiping the room;দড়ি~rope|কেট|cut|cutting the rope;খাতা~notebook|ভর|fill|filling the notebook'),lambda x:(f'সে~3SG {x[0]} {x[1]}~{x[2]}+ে~CVB ফেল~throw+ল~PST.3',f'He/she finished {x[3]}.'),'Review whether vector ফেল should use lexical gloss throw or a separate project-specific completive label; free translation may require contextual adjustment.')
family('X05-converb-vector-keep',D,'test',L('দরজা~door|খুল|open;জানালা~window|বন্ধ~closed|কর;চিঠি~letter|লিখ|write;বই~book|পড়|read;ব্যাগ~bag|গুছি|arrange;ছবি~picture|এঁক|draw;টাকা~money|গুন|count;নাম~name|লিখ|write;কাগজ~paper|কেট|cut;কাপড়~clothes|ধু|wash'),lambda x:((f'তুমি~2 {x[0]} '+('বন্ধ~closed কর~do+ে~CVB' if x[1]=='বন্ধ~closed' else f'{x[1]}~{x[2]}'+('য়ে~CVB' if x[1]=='গুছি' else 'য়ে~CVB' if x[1]=='ধু' else '+ে~CVB')).replace('গুছি~arrangeয়ে','গুছি~arrange+য়ে').replace('ধু~washয়ে','ধু~wash+য়ে')+' রাখ~keep+ো~IMP.2'),f'Keep the {x[0].split("~")[1]} ready in the intended state.'),'Review resultative vector semantics and nonfinite stem choices; translation is intentionally broad.')
D='negation'
family('G01-present-negation',D,'dev',L('কর|do|কাজ~work;পড়|read|বই~book;লিখ|write|গল্প~story;দেখ|see|নাটক~play;শুন|hear|গান~song;ধর|catch|মাছ~fish;তুল|lift|ভার~weight;রাখ|keep|টাকা~money;শিখ|learn|অঙ্ক~arithmetic;কিন|buy|ফল~fruit'),lambda x:(f'আমি~1SG {x[2]} {x[0]}~{x[1]}+ি~PRS.1 না~NEG',f'I do not {x[1]} {x[2].split("~")[1]}.'))
family('G02-future-negation',D,'train',L('কর|do|রান্না~cooking;পড়|read|খবর~news;লিখ|write|চিঠি~letter;দেখ|see|খেলা~game;শুন|hear|বক্তৃতা~lecture;ধর|catch|ট্রেন~train;তুল|lift|ব্যাগ~bag;রাখ|keep|কাগজ~paper;শিখ|learn|ইংরেজি~English;কিন|buy|চাল~rice'),lambda x:(f'আমরা~1PL {x[2]} {x[0]}~{x[1]}+ব~FUT.1 না~NEG',f'We will not {x[1]} {x[2].split("~")[1]}.'))
family('G03-negative-existential',D,'train',L('জল|water;দুধ|milk;চাল|rice;ডাল|lentils;তেল|oil;লবণ|salt;চিনি|sugar;ময়দা|flour;মধু|honey;আটা|flour'),lambda x:(f'এখানে~here {x[0]}~{x[1]} নেই~NEG.EXIST',f'There is no {x[1]} here.'))
family('G04-negative-imperative',D,'train',L('খেল|play;বল|speak;লিখ|write;পড়|read;দৌড়|run;হাস|laugh;নাচ|dance;কাঁদ|cry;হাঁট|walk;বস|sit'),lambda x:(f'তুমি~2 এখন~now {x[0]}~{x[1]}+ো~IMP.2 না~NEG',f'Do not {x[1]} now.'),'Review imperative versus request particle reading; intended prohibitive context.')
family('G05-negative-perfect-ni',D,'test',L('কর|do|কাজ~work;পড়|read|প্রবন্ধ~article;লিখ|write|উত্তর~answer;দেখ|see|নাটক~play;শুন|hear|খবর~news;ধর|catch|বাস~bus;তুল|lift|বাক্স~box;রাখ|keep|চিঠি~letter;শিখ|learn|গান~song;কিন|buy|ওষুধ~medicine'),lambda x:(f'আমি~1SG এখনও~still {x[2]} {x[0]}~{x[1]}+ি~PRS.1+নি~NEG.PRF',f'I have not yet {dict(do="done",read="read",write="written",see="seen",hear="heard",catch="caught",lift="lifted",keep="kept",learn="learned",buy="bought")[x[1]]} the {x[2].split("~")[1]}.'),'Review negative perfect allomorphy: segmentation and analysis of -ইনি are provisional.')
D='particles'
family('P01-ar-nominal-coordination',D,'dev',L('বই~book|খাতা~notebook;কলম~pen|পেনসিল~pencil;চা~tea|কফি~coffee;ভাত~rice|ডাল~lentils;ফুল~flower|ফল~fruit;জল~water|দুধ~milk;জামা~shirt|জুতো~shoe;ছবি~picture|গল্প~story;মধু~honey|চিনি~sugar;রুটি~bread|সবজি~vegetable'),lambda x:(f'{x[0]} আর~and {x[1]} দু~two+টো~CLF+ই~FOC চাই~want.PRS.1',f'I want both {x[0].split("~")[1]} and {x[1].split("~")[1]}.'))
family('P02-attached-additive-o',D,'train',L('মা|mother;বাবা|father;দাদা|elder_brother;দিদি|elder_sister;কাকা|uncle;মামা|uncle;পিসি|aunt;মাসি|aunt;ঠাকুমা|grandmother;দাদু|grandfather'),lambda x:(f'{x[0]}~{x[1]}+ও~ADD কাল~tomorrow আস~come+বে~FUT',f'The {x[1].replace("_"," ")} will come tomorrow too.','Someone else is already expected tomorrow.'))
family('P03-polar-question-ki',D,'train',L('কর|do|কাজ~work;পড়|read|বই~book;লিখ|write|চিঠি~letter;দেখ|see|ছবি~picture;শুন|hear|গান~song;ধর|catch|বাস~bus;তুল|lift|ব্যাগ~bag;রাখ|keep|খাতা~notebook;শিখ|learn|বাংলা~Bangla;কিন|buy|ফল~fruit'),lambda x:(f'তুমি~2 কি~Q {x[2]} {x[0]}~{x[1]}+বে~FUT',f'Will you {x[1]} {x[2].split("~")[1]}?'))
family('P04-to-common-ground',D,'train',L('আমি~1SG|কর~do+ি~PRS.1|কাজ~work;আমরা~1PL|পড়~read+ি~PRS.1|বই~book;সে~3SG|লেখ~write+ে~PRS.3|গল্প~story;তিনি~3.HON|দেখ~see+েন~PRS.HON|ছবি~picture;তারা~3PL|শোন~hear+ে~PRS.3|গান~song;আমি~1SG|ধর~catch+ি~PRS.1|বাস~bus;সে~3SG|তোল~lift+ে~PRS.3|ব্যাগ~bag;তিনি~3.HON|রাখ~keep+েন~PRS.HON|খাতা~notebook;আমরা~1PL|শিখ~learn+ি~PRS.1|বাংলা~Bangla;তারা~3PL|কেন~buy+ে~PRS.3|ফল~fruit'),lambda x:(f'{x[0]} তো~PRT {x[2]} {x[1]}',f'As you know, {x[0].split("~")[1]} {x[1].split("~")[1].split("+")[0]} {x[2].split("~")[1]}.','Speaker reminds hearer of an assumed shared fact.'),'Gloss PRT is a cover label; common-ground interpretation is separately recorded.')
family('P05-ar-cessation',D,'test',L('কর|do|কাজ~work;পড়|read|খবর~news;লিখ|write|চিঠি~letter;দেখ|see|নাটক~play;শুন|hear|গান~song;ধর|catch|মাছ~fish;তুল|lift|ভার~weight;রাখ|keep|টাকা~money;শিখ|learn|অঙ্ক~arithmetic;কিন|buy|ফল~fruit'),lambda x:(f'সে~3SG আর~anymore {x[2]} {x[0]}~{x[1]}+বে~FUT না~NEG',f'He/she will not {x[1]} {x[2].split("~")[1]} anymore.','The activity was habitual in the past and the speaker states it will cease.'),'Reference reading requires discourse; runner does not receive context, so report this family separately rather than treating every alternative reading as an error.')
D='lexical_context'
family('A01-kal-temporal',D,'dev',L('কর|do|কাজ~work;পড়|read|বই~book;লিখ|write|চিঠি~letter;দেখ|see|ছবি~picture;শুন|hear|গান~song'),lambda x:('', '' )) if False else None
family('A01-kal-temporal',D,'dev',[(a,b,c,k) for a,b,c in L('কর|do|কাজ~work;পড়|read|বই~book;লিখ|write|চিঠি~letter;দেখ|see|ছবি~picture;শুন|hear|গান~song') for k in [0,1]],lambda x:(f'আমি~1SG কাল~'+('tomorrow' if x[3] else 'yesterday')+f' {x[2]} {x[0]}~{x[1]}+'+('ব~FUT.1' if x[3] else 'লাম~PST.1'),f'I {"will "+x[1] if x[3] else dict(do="did",read="read",write="wrote",see="saw",hear="heard")[x[1]]} {x[2].split("~")[1]} {"tomorrow" if x[3] else "yesterday"}.'))
family('A02-fol-fruit-result',D,'train',L('পাকা~ripe|fruit;মিষ্টি~sweet|fruit;টাটকা~fresh|fruit;টক~sour|fruit;রসালো~juicy|fruit;পরীক্ষা~exam+র~GEN|result;নির্বাচন~election+ের~GEN|result;গবেষণা~research+র~GEN|result;খেলা~game+র~GEN|result;ভোট~vote+ের~GEN|result'),lambda x:(f'{x[0]} ফল~{x[1]} দেখ~see+ো~IMP.2',f'Look at the {x[1]}.'))
family('A03-matha-body-top',D,'train',L('শিশু~child+র~GEN|head;ছেলে~boy+র~GEN|head;মেয়ে~girl+র~GEN|head;ঘোড়া~horse+র~GEN|head;পাখি~bird+র~GEN|head;পাহাড়~mountain+ের~GEN|top;গাছ~tree+ের~GEN|top;খুঁটি~pole+র~GEN|top;মিনার~tower+ের~GEN|top;স্তম্ভ~pillar+ের~GEN|top'),lambda x:(f'{x[0]} মাথা~{x[1]} দেখ~see+ো~IMP.2',f'Look at the {x[1]}.'))
family('A04-pata-leaf-page',D,'test',L('আম~mango+ের~GEN|leaf;নিম~neem+ের~GEN|leaf;বট~banyan+ের~GEN|leaf;কলা~banana+র~GEN|leaf;তুলসী~basil+র~GEN|leaf;বই~book+এর~GEN|page;খাতা~notebook+র~GEN|page;পত্রিকা~magazine+র~GEN|page;সংবাদপত্র~newspaper+ের~GEN|page;অভিধান~dictionary+ের~GEN|page'),lambda x:(f'{x[0]} পাতা~{x[1]} দেখ~see+ো~IMP.2',f'Look at the {x[1]}.'))
family('A05-chal-rice-move',D,'test',L('আতপ~nonparboiled|rice;সিদ্ধ~parboiled|rice;বাসমতী~basmati|rice;গোবিন্দভোগ~Gobindobhog|rice;মোটা~coarse|rice;দাবা~chess+র~GEN|move;ঘোড়া~knight+র~GEN|move;রাজা~king+র~GEN|move;নৌকা~rook+র~GEN|move;গজ~bishop+এর~GEN|move'),lambda x:(f'{x[0]} চাল~{x[1]} দেখ~see+ো~IMP.2',f'Look at the {x[1]}.','Chess context' if x[1]=='move' else 'Food preparation context'),'Review lexical translation of chess pieces and genitive spelling.')
# Final editorial corrections before writing. All corrections made without running model predictions.
fix={
 'নদের ছবি আঁকো':'সাগরের ছবি আঁকো',
}
# Update specific entries without relying on engine output.
for r in records:
    if r['input'].startswith('নদের ছবি'):
        r['tokens'][0]=t('সাগর~sea+ের~GEN');r['translation']='Draw a picture of the sea.'
    if r['group']=='C02-genitive-pronoun':
        w=r['tokens'][0]['word']; alternatives={'আমাদের':'আমা~1PL+দের~GEN','তোমাদের':'তোমা~2PL+দের~GEN','তাদের':'তা~3PL+দের~GEN'}
        if w in alternatives:r['tokens'][0]=t(alternatives[w])
    if r['group']=='V05-converb-instrument-manner':
        # Replace an awkward numeric template with a varied manner-of-motion series.
        items=L('ব্যাগ~bag|ধর|catch|holding a bag;ছাতা~umbrella|ধর|hold|holding an umbrella;চিঠি~letter|পড়|read|reading a letter;গান~song|শুন|hear|listening to a song;শিশু~child+কে~OBJ|ধর|hold|holding a child;ফুল~flower|নিয়|take|carrying flowers;বই~book|নিয়|take|carrying a book;মাথা~head|নিচু~low কর|do|with head lowered;চোখ~eye|ঢেক|cover|covering the eyes;হাত~hand|নাড়|wave|waving a hand')
        a,b,c,d=items[int(r['id'].split('-')[1])-191]
        verb='নিয়ে~take.CVB' if b=='নিয়' else ('নিচু~low কর~do+ে~CVB' if b=='নিচু~low কর' else (b+'~'+c+(' +dummy' if False else '+িয়ে~CVB' if b=='নাড়' else '+ে~CVB')))
        r['tokens']=[t(s) for s in f'সে~3SG {a} {verb} এগি~advance+য়ে~CVB চল~move+ল~PST.3'.split()];r['translation']=f'He/she moved forward {d}.'
        r['reviewNotes']='Review manner converb and allomorphic stem segmentation.'
    if r['group']=='P04-to-common-ground':
        en=[ 'As you know, I work.', 'As you know, we read books.', 'As you know, he/she writes stories.', 'As you know, he/she looks at pictures.', 'As you know, they listen to songs.', 'As you know, I catch the bus.', 'As you know, he/she lifts the bag.', 'As you know, he/she keeps notebooks.', 'As you know, we learn Bangla.', 'As you know, they buy fruit.' ]
        r['translation']=en[int(r['id'].split('-')[1])-331]
    if r['group']=='A04-pata-leaf-page' and r['tokens'][0]['word']=='বইএর':r['tokens'][0]=t('বই~book+য়ের~GEN')
    if r['group']=='A05-chal-rice-move' and r['tokens'][0]['word']=='গজএর':r['tokens'][0]=t('গজ~bishop+ের~GEN')
    if r['group']=='G05-negative-perfect-ni':
        old=r['tokens'][-1]['segments'];r['tokens'][-1]=t(old[0]['surface']+'~'+old[0]['gloss']+'+িনি~NEG.PRF.1')
    if r['group']=='P02-attached-additive-o':
        r['context']='Another person is already expected tomorrow; the utterance adds this person.'
    if r['group']=='G04-negative-imperative':r['context']='A speaker prohibits the activity; not a polite request to perform it.'
    if r['group']=='X04-converb-vector-finish':
        r['tokens'][-1]=t('ফেল~COMPL+ল~PST.3')
        r['reviewNotes']='Project-specific COMPL gloss for the completive vector; check semantic contribution in each sentence.'
    if r['group']=='X05-converb-vector-keep':
        r['tokens'][-1]=t('রাখ~RES+ো~IMP.2')
        r['reviewNotes']='Project-specific RES gloss for the resultative vector; confirm each analysis.'
        r['translation']=['Keep the door open.','Keep the window closed.','Write the letter and keep it ready.','Read the book in advance.','Pack the bag and keep it ready.','Draw the picture and keep it ready.','Count the money and keep it ready.','Write down the name.','Cut the paper and keep it ready.','Wash the clothes and keep them ready.'][int(r['id'].split('-')[1])-241]
    if r['group']=='X01-noun-do':r['translation']=['They helped.','They believed.','They tried.','They complained.','They asked a question.','They protested.','They discussed it.','They made a request.','They showed respect.','They conducted a test.'][int(r['id'].split('-')[1])-201]
    if r['group']=='X02-noun-give':r['translation']=['He/she gave an answer.','He/she gave advice.','He/she gave permission.','He/she gave consent.','He/she made a promise.','He/she gave instructions.','He/she gave testimony.','He/she gave the news.','He/she issued a statement.','He/she gave an explanation.'][int(r['id'].split('-')[1])-211]
    if r['group']=='X03-noun-take':r['translation']=['We made a decision.','We rested.','We took an oath.','We took responsibility.','We said goodbye.','We took shelter.','We took the initiative.','We took a risk.','We took leave.','We learned a lesson.'][int(r['id'].split('-')[1])-221]
    if r['group']=='F05-past-honorific' and r['tokens'][2]['word']=='জাপানি':r['tokens'][2]=t('জাপানি~Japanese');r['translation']='He/she learned Japanese yesterday.'
    r['input']=' '.join(x['word'] for x in r['tokens'])+('?' if r['translation'].endswith('?') else '।')
assert len(records)==400
counts=collections.Counter(r['split'] for r in records);assert counts=={'dev':80,'train':200,'test':120},counts
assert len({r['input'] for r in records})==400
for r in records:
    for tok in r['tokens']:
        assert ''.join(s['surface'] for s in tok['segments'])==tok['word'],(r['id'],tok)
        assert all(s['gloss'] and not any(c in s['gloss'] for c in ' -') for s in tok['segments']),(r['id'],tok)
data={'dataset':'BCIG-Bench 400','version':'0.1-draft','status':'constructed machine-assisted draft; no independent review','resourceAccounting':{'ruleAuthorMinutes':None,'ruleDevelopmentDescription':'v64.1 pilot rule engine frozen for structural checks; historical exposure and authoring effort unaudited'},'records':records}
(P/'BCIG-Bench-400-draft.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
with (P/'BCIG-Bench-400-review.csv').open('w',encoding='utf-8-sig',newline='') as f:
    fields=['id','split','group','phenomenon','input','segmentation','gloss','translation','context','source','reviewStatus','reviewNotes','reviewer','decision','corrected_segmentation','corrected_gloss','reviewer_notes'];w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
    for r in records:
        w.writerow({**{k:r.get(k,'') for k in fields},'segmentation':' '.join('-'.join(s['surface'] for s in x['segments']) for x in r['tokens']),'gloss':' '.join('-'.join(s['gloss'] for s in x['segments']) for x in r['tokens'])})
print(counts, 'tokens',sum(len(r['tokens']) for r in records),'morphemes',sum(len(t['segments']) for r in records for t in r['tokens']))
