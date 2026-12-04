import json, re
SEG=[(0.854,5.518),(5.94,6.03),(6.418,8.390),(8.904,10.116),(10.585,14.053),(14.564,18.308),(18.785,21.201),(21.387,22.194),(22.647,25.714),(26.400,27.466),(27.762,29.680),(30.026,33.195),(33.600,35.251),(35.855,37.859),(38.283,40.598),(40.857,41.627),(42.045,42.838),(43.149,44.518),(44.780,45.46)]
# what was actually said in each speech segment (Whisper turbo transcript, reconciled with the script)
SEGTXT=["میخوای ویدیو بسازی ولی نمیخوای جلو دوربین بیای و نه دستت تو جیبت بره","خب","یه مهارت هست به اسم فیس‌لس شُرتز","که با Claude کار می‌کنه","فقط با یه موضوع یه ویدیوی عمودی کامل برات می‌سازه","یعنی متن صدا زیرنویسی که دقیقاً با کلمه‌ها جلو می‌ره","تصویر متحرک و موسیقی همه‌اش با","کد ساخته می‌شه","بدون عکس و ویدیوی هوش مصنوعی و بدون هیچ هزینه‌ای","طبق مستندات","این Skill شش سبک","داره از توضیح علمی سه‌بعدی تا تاریخ روی کاغذ","صدا رو هم می‌تونه خودش بسازه","یا می‌تونی صدای خودت رو ضبط کنی","تو فقط موضوع رو بگو طرح رو ببین","و بگو بساز","بدون چهره","بدون هزینه فقط","ایده‌ی تو"]
LINES=["میخوای ویدیو بسازی ولی نمیخوای جلو دوربین بیای و نه دستت تو جیبت بره","خب یه مهارت هست به اسم «فیس‌لس شُرتز» که با Claude کار می‌کنه","فقط با یه موضوع یه ویدیوی عمودی کامل برات می‌سازه","یعنی متن صدا زیرنویسی که دقیقاً با کلمه‌ها جلو می‌ره تصویر متحرک و موسیقی همه‌اش با کد ساخته می‌شه","بدون عکس و ویدیوی هوش مصنوعی و بدون هیچ هزینه‌ای","طبق مستندات این Skill شش سبک داره از توضیح علمی سه‌بعدی تا تاریخ روی کاغذ","صدا رو هم می‌تونه خودش بسازه یا می‌تونی صدای خودت رو ضبط کنی","تو فقط موضوع رو بگو طرح رو ببین و بگو «بساز»","بدون چهره بدون هزینه فقط ایده‌ی تو"]
def wt(w):
    if re.search('[A-Za-z]',w): return 4.0
    return max(1.0,len(re.sub(r'[^\u0600-\u06FF]|[\u200c«»،؛؟.]','',w)))
lw=[l.split() for l in LINES]; flat=[(i,w) for i,l in enumerate(lw) for w in l]
sw=[w for s in SEGTXT for w in s.split()]
norm=lambda w: re.sub(r'[«»،؛؟.\u200c\u064b-\u065f]','',w)
assert [norm(w) for _,w in flat]==[norm(w) for w in sw], 'segment text and line text differ'
out=[]; k=0
for (s,e),txt in zip(SEG,SEGTXT):
    ws=txt.split(); W=sum(wt(w) for w in ws); acc=0
    for w in ws:
        a=s+(e-s)*acc/W; acc+=wt(w); b=s+(e-s)*acc/W
        out.append(dict(w=flat[k][1],line=flat[k][0],s=round(a,3),e=round(b-0.01,3))); k+=1
lines=[]
for i,l in enumerate(LINES):
    ws=[x for x in out if x['line']==i]; lines.append(dict(i=i,text=l,start=ws[0]['s'],end=ws[-1]['e']))
json.dump(dict(duration=46.4,lines=lines),open('lines.json','w'),ensure_ascii=False,indent=1); json.dump(out,open('words.json','w'),ensure_ascii=False,indent=1)
for l in lines: print(l['i'],l['start'],l['end'])
