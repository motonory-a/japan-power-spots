"""Review signals computed before OSM attributes are discarded. Never export notes."""
import re
import unicodedata

STATE=r'閉店|閉業|休業|廃業|移転|営業終了|閉鎖|閉館|営業休止|長期休|移設|休店|廃店|廃止|閉庵|解体済'
SCHEDULE=re.compile(r'(?:月|火|水|木|金|土|日)曜|毎週|定休|祝日|午前|午後|時に|\d\s*時|\d:\d\d|\d日|売[り]?切|品切|季節|年末年始|不定休|お盆|臨時休業日')
NOTICE=re.compile(STATE+r'|\b(?:closed down|permanently closed|demolished|shut down|no longer exists|out of business|permanent closure|relocated|moved away)\b',re.I)
STATUS=re.compile(r'(?:24/7)?(?:closed|permanentlyclosed|temporarilyclosed|closeddown|off|vacant|abandoned|disused|removed|demolished|relocated|construction|collapsed|ruins|inactive|shut|shutdown|no)$')
HOMES={'house','residential','apartments','detached'}
NONFOOD={'parking','parking_space','bicycle_parking','motorcycle_parking','parking_entrance',
         'hospital','school','kindergarten','social_facility','clinic','university','college','nursing_home'}
OTHER={'photo','optician','electronics','hairdresser','clothes','pet','toys','fabric','florist'}
GENERIC=set('name coffee cafe restaurant カレー ラーメン店 ラーメン 寿司 そば うどん お好み焼き 焼肉 パン屋 食堂 喫茶店'.split())
UNCLEAR=re.compile('駐車場$|駐輪場$|専用駐車|お客様駐車|釣具店$|無料案内所|かわらけ売店|ガールズバー|インターネットカフェ|(?<!プラ)ネットカフェ|漫画喫茶|まんがランド|自遊空間|出会いカフェ|快活club|customer parking$|car park$',re.I)

def fold(s):
    return unicodedata.normalize('NFKC',s).strip().casefold()

def notice(v):
    for part in re.split(r'[。;；\n]',fold(v)):
        if not part:continue
        compact=re.sub(r'[\s"「」“”\'‘’]+','',part)
        if re.search(r'廃業|閉業|移転|無期限休業|長期休業|永久閉店',compact):return True
        if SCHEDULE.search(part) or 'closed before restaurant hours' in part:continue
        if NOTICE.search(part) or re.search(STATE,compact) or STATUS.fullmatch(compact):return True
        if re.search(r'\b(?:business is|may be|temporarily|possibly|now) closed\b',part):return True
    return False

def signals(t):
    # Current feature only. Do not treat former cuisine, website, or brand as the shop.
    if t.get('_review'):return t['_review']
    if any(notice(t.get(k,'')) for k in ('name','name:ja','name:en','opening_hours','status','operational_status')):
        return 'state'
    if any(notice(v) for k,v in t.items() if k.split(':')[0].lower() in ('note','description','fixme') or k.startswith('wheelchair:description')):
        return 'review'
    if t.get('building') in ('collapsed','ruins','construction','demolished','disused','abandoned') or any(
        t.get(k+':building','no') not in ('no','false','0','') for k in ('demolished','abandoned','disused','razed','removed','construction')):
        return 'building'
    if t.get('building') in HOMES:return 'housing'
    if t.get('amenity') in NONFOOD or t.get('healthcare') or t.get('office') or t.get('shop') in OTHER:
        return 'facility'
    name=fold(t.get('name:ja') or t.get('name',''))
    if name in GENERIC or UNCLEAR.search(name) or (';' in name and name!='w;hall'):return 'use'
    return ''

def aliases(t):
    for k in ('name','name:ja','name:en'):
        v=fold(t.get(k,''))
        if v:
            yield re.sub(r'\s*[（(【\[]?\s*(?:'+STATE+r'|closed|moved|relocated)(?:済み?|中)?\s*[）)】\]]?$', '',v)
