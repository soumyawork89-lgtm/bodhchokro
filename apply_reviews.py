"""Apply human decisions to draft JSON. A declaration is not verification of reviewer identity."""
import argparse,csv,json,unicodedata as U,pathlib
p=argparse.ArgumentParser();p.add_argument('draft');p.add_argument('review_csv',nargs='+');p.add_argument('-o','--output',required=True);a=p.parse_args()
d=json.load(open(a.draft,encoding='utf-8'));rows={}
for path in a.review_csv:
    for row in csv.DictReader(open(path,encoding='utf-8-sig',newline='')):
        k=row['id'];assert k not in rows,'Duplicate review ID '+k;rows[k]=row
known={r['id'] for r in d['records']};assert not set(rows)-known,'Unknown review ID(s)'
errors=[];changed=[]
for r in d['records']:
    row=rows.get(r['id'],{});decision=row.get('decision','').strip().lower();reviewer=row.get('reviewer','').strip()
    if not decision:continue
    if decision not in ('approve','revise','exclude') or not reviewer:errors.append(r['id']+': decision and reviewer required');continue
    if decision=='exclude':r['reviewStatus']='excluded';r['reviewer']=reviewer;r['reviewNotes']=row.get('reviewer_notes','');continue
    if decision=='revise':
        surfaces=row.get('corrected_segmentation','').split();glosses=row.get('corrected_gloss','').split()
        if len(surfaces)!=len(r['tokens']) or len(glosses)!=len(r['tokens']):errors.append(r['id']+': token count mismatch');continue
        revised=[]
        for tok,s,g in zip(r['tokens'],surfaces,glosses):
            ss=[U.normalize('NFC',x) for x in s.split('-')];gg=g.split('-')
            if len(ss)!=len(gg) or ''.join(ss)!=tok['word'] or any(not x for x in ss+gg) or 'UNK' in gg:break
            revised.append({'word':tok['word'],'segments':[{'surface':x,'gloss':y} for x,y in zip(ss,gg)]})
        if len(revised)!=len(r['tokens']):errors.append(r['id']+': invalid boundary alignment');continue
        r['tokens']=revised
    r['reviewStatus']='independently-reviewed';r['reviewer']=reviewer;r['reviewerDecision']=decision;r['reviewerNotes']=row.get('reviewer_notes','');changed.append(r['id'])
if errors:raise SystemExit('\n'.join(errors))
# Exclusions retain audit provenance; the original draft is never modified.
d['excludedRecords']=[r for r in d['records'] if r['reviewStatus']=='excluded'];d['records']=[r for r in d['records'] if r['reviewStatus']!='excluded']
d['status']='review declarations imported; software does not authenticate reviewer independence';d['version']='0.2-review-import';pathlib.Path(a.output).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
print('Reviewer declarations:',len(changed),'Excluded:',len(d['excludedRecords']),'Remaining unreviewed:',sum(r['reviewStatus']!='independently-reviewed' for r in d['records']))
