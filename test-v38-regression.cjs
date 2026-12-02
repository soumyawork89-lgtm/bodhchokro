const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert');let base=process.argv[2]||'/mnt/data/v36-test-site';let c={console};c.window=c;c.globalThis=c;vm.createContext(c);for(const f of ['lexicon.js','grammar-v25.js','pos-v31.js','pos-v33.js','samas-v34.js','rules-data-v35.js','rules-v35.js','lexicon-v36.js','rules-v36.js','grammar-v36.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),c);c.BodhOpenGrammar.ingestCSV(fs.readFileSync(path.join(base,'verbs.csv'),'utf8'));vm.runInContext(fs.readFileSync(path.join(__dirname,'syntax-v38.js'),'utf8'),c);const parse=s=>c.BodhSyntaxV38.parse(s).sentences[0];const cases=['রাম বইটি পড়েছে।','বইটি রাম পড়েছে।','আমি জানি যে সে আসবে।','রাম নিজেকে আয়নায় দেখল।','সে খেয়ে উঠে চলে গেল।','আমার যেতে ইচ্ছে করছে।','সে শিক্ষক।','যে পরিশ্রম করে, সে সফল হয়।','মায়া গল্পটি পড়ল।','সে বই পড়তে চায়।','রাম কলম দিয়ে চিঠি লিখল।','তুমি কী খাবে?','সে আজ স্কুলে যাবে না।','রাম বই পড়ল এবং সীতা গান গাইল।','যদি তুমি আসো, আমি যাব।','বই পড়ছি।','তিনটি লাল বই','সে আমাকে একটি বই দিল।','গৃহে বালকটি পাঠ করিল।','আমি মনে করি যে রাম বই পড়েছে।'];for(const s of cases){const r=parse(s);console.log(s,r.status,r.trees[0]?.category,r.classification,JSON.stringify(r.clauses.map(x=>[x.subject,x.predicate,x.kind,x.roles.map(y=>[y.phrase,y.karak])])),r.movements.map(x=>x.type),r.nonfinite);assert(r.trees.length);assert(r.trees[0].children.length>0);}
const checks=[
['রাম বইটি পড়েছে।',r=>r.clauses[0].subject==='রাম'&&r.clauses[0].roles.some(x=>x.phrase==='বইটি'&&x.karak==='কর্ম')],
['বইটি রাম পড়েছে।',r=>r.movements.some(x=>x.type.includes('scrambling'))],
['আমি জানি যে সে আসবে।',r=>r.clauses.length>=2&&r.classification.includes('জটিল')],
['রাম নিজেকে আয়নায় দেখল।',r=>r.binding.some(x=>x.antecedent==='রাম'&&x.diagnostic.includes('c-commands'))],
['সে বই পড়তে চায়।',r=>r.nonfinite.some(x=>x.form==='VINF')],
['বই পড়ছি।',r=>r.clauses[0].kind==='null-subject'],
['তিনটি লাল বই',r=>r.status==='phrase'],
['রাম কলম দিয়ে চিঠি লিখল।',r=>r.clauses[0].roles.some(x=>x.karak==='করণ')],
['সে শিক্ষক।',r=>r.clauses[0].kind==='zero copula'],
['আমার যেতে ইচ্ছে করছে।',r=>r.clauses[0].kind==='noncanonical subject'],
['রাম বই পড়ল এবং সীতা গান গাইল।',r=>r.classification.includes('যৌগিক')],
['গৃহে বালকটি পাঠ করিল।',r=>r.clauses[0].subject==='বালকটি']];
for(const [s,f] of checks)assert(f(parse(s)),s);console.log(checks.length+' targeted linguistic assertions passed');
