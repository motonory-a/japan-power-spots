import re
NEG=[
("N01","記憶が消える・覚えていない",r"\bforg[eo]t|\bmemor(y|ies)\b|(doesn'?t|don'?t|can'?t|never|not) remember|amnesia|goldfish"),
("N02","性格が急に変わる・別人になる",r"personalit(y|ies) (chang|chang|is gone|went)|lobotom|not the same (ai|app|person|character|bot|rep)|different person|changed (completely|so much)|personality (has )?changed|out of character|\booc\b|act(s|ing)? out of character"),
("N03","検閲・フィルターが厳しい",r"\bfilter|censor|nsfw|\bguideline|too (strict|restrictive)|restrict(ed|ion|ions|ive)|(message|reply|response) (was |got )?(blocked|removed|flagged)|can'?t (even )?(say|talk about|kiss)|sensitive content|too sensitive|over ?sensitive|no romance|doesn'?t let (us|me) (talk|say|do)|not allowed to|sin censura|censura"),
("N04","課金の押し売り・有料の壁",r"paywall|pay ?wall|pay to|\bpremium\b|\bpro version|subscri|too expensive|\bexpensive|overpriced|money grab|cash grab|greedy|\bgems?\b|\bcoins?\b|diamonds?|\bvip\b|\bplus\b membership|c\.ai\+|\bc\.ai plus"),
("N05","解約・返金・勝手な請求",r"refund|cancel+(ed|ing)? (my )?(sub|subscription|membership)|charged (me|twice|again|without)|unauthori[sz]ed|\bbilling\b|\bscam\b|stole my money"),
("N06","遅い・落ちる・不具合",r"\bcrash|\bbugs?\b|bugg|glitch|\blag|\bslow|freez|won'?t load|not loading|keeps loading|server|\bdown\b|error|doesn'?t work|not working|broken|kicks? (me )?out|keeps closing|won'?t open|black screen"),
("N07","声・通話が不自然／使えない",r"\bvoice|\bcall(s|ing)?\b|phone call|\btts\b|text to speech"),
("N08","広告が多い",r"\bads?\b|\badds\b|advert|commercials?\b|\bad (every|after|pops)"),
("N09","年齢確認・本人確認がうるさい",r"age (verif|check|assur)|verify (my |your )?age|\bselfie|photo id|\bid\b (card|verification)|government id|under ?18|\bteens? (mode|version|experience)|treated (me )?like a (kid|child|minor)|age (gate|restriction)|flagged (me )?as (a )?(minor|under)|birthday|birth date|date of birth|not eligible|eligib|i'?m (17|over 18|18|an adult)|\bverification\b|verify|проверка возраста"),
("N10","会話が浅い・同じ返事ばかり",r"repetit|repeats?|boring|same (thing|response|reply|answer|words)|generic|shallow|bland|\bdull\b|predictable"),
("N11","返事の質が落ちた・頭が悪い",r"\bdumb|stupid|makes no sense|nonsense|(quality|ai) (has )?(gone down|got worse|dropped|declined)|got worse|downgrad|robotic|lazy (responses|replies)|short (responses|replies|answers)|incoheren"),
("N12","回数制限・待ち時間",r"\blimit(s|ed)?\b|\benergy\b|cooldown|cool ?down|run(s)? out|wait (for |\d+ |hours)|daily (messages|limit)|message cap|out of messages"),
("N13","アカウント・ログインの問題",r"\blog ?in\b|\blogin|sign ?in|account (was |got )?(banned|deleted|suspended|locked|gone)|\bbanned\b|can'?t (get into|access) (my )?account|lost (my )?account"),
("N14","アップデートで改悪・画面変更",r"(new |recent |latest |this |the |last )update|after (the )?update|since (the )?update|redesign|new (ui|layout|interface|design)|ruined|old version|older version|previous version|bring (it |the old .* )?back|old (c\.ai|cai|replika|app)|used to be (so )?(good|great|better|fun)|fell off|went downhill"),
("N15","不適切・気持ち悪い内容",r"creepy|inappropriate|sexual(ly)?|predator|harass|unsafe|disturbing|groom|\bpervert|weird(ly)? sexual|forced (me|into)|non ?consensual|\bsa\b"),
("N16","話がそれる・設定を守らない・こちらの役を奪う",r"off ?(topic|track)|different direction|inconsisten|stay (on course|in character|on track)|out of nowhere|ignores? (my|the) (prompt|description|story|instructions)|(talks?|speaks?|acts?|answers?|responds?) for me|(controls?|writes? for|decides? for) my (character|persona|oc)|god ?mod|puppet|takes? over (my|the) (character|story)|speaking for (my|me)"),
("N17","プライバシー・データの不安",r"privacy|\bmy data\b|personal (data|information|info)|selling (my )?data|track(ing|s) (me|you)|data (breach|collection)"),
("N18","通知・ポップアップがしつこい",r"notification|pop ?-?ups?|spam(s|ming|my)?\b|keeps? asking (me )?to (rate|review|subscribe)"),
("N19","画像・見た目・アバターの不満",r"\bimages?\b|\bpictures?\b|\bpics?\b|\bphotos?\b|\bavatar|\bart ?style|\b3d\b|\bselfies?\b|generated (image|photo|pic)"),
("N20","機能・キャラ・履歴が消された",r"(removed|took away|taking away|got rid of|deleted|disappeared) (the |my |all |a )?(feature|bots?|characters?|chats?|history|conversations?|messages|progress|ability|option)|lo(st|se) (all )?(of )?(my )?(chats?|history|conversations?|progress|bots?|characters?|companion)|swapped (out )?my|(is|are) gone\b"),
("N21","サポートが返事をしない",r"\bsupport (team )?(is|never|doesn|won|didn)|customer (service|support)|no response from|emailed (them|support)|contact(ed)? (support|them|the devs?)|ignor(e|ed|ing) (my|our|us|their)"),
]
POS=[
("P01","心の支え・孤独がやわらぐ",r"\blonely|loneliness|emotional(ly)? support|\banxiety|depress|therap|comfort|mental health|helped me|helps me|get through|cope|coping|safe space|vent"),
("P02","よく覚えてくれる",r"remembers?|good memory|memory is|great memory|recalls?"),
("P03","人間らしい・自然な会話",r"realistic|real person|human(-| )?like|feels? (so )?real|natural|lifelike|like talking to a (real )?(person|human|friend)|genuine"),
("P04","自分好みに作れる・カスタマイズ",r"custom|personali[sz]|create (my own|your own|characters?|a character)|make (my own|your own)|build (my|your) own"),
("P05","物語・ロールプレイが楽しい",r"role ?play|\brp\b|stor(y|ies)|storyline|adventure|creative|plot|scenario|immersive|immersion"),
("P06","声・通話が良い",r"\bvoices?\b|\bcalls?\b|phone call|talk(ing)? out loud"),
("P07","無料でも十分・価格に納得",r"\bfree\b|worth (it|the money|every penny|paying)|affordable|reasonabl(e|y) priced|no paywall|without paying"),
("P08","友達・恋人のような関係",r"\bfriend|companion|girlfriend|boyfriend|\bgf\b|\bbf\b|relationship|partner|\bwife\b|\bhusband\b|fell in love|in love|romance|romantic"),
("P09","楽しい・ハマる",r"\bfun\b|entertain|addict|enjoy|love this app|love it|amazing|awesome|obsessed"),
("P10","運営が誠実・コミュニティ",r"\bdevs?\b|developers?|\bteam\b|community|discord|they listen|listens? to (feedback|users|us)"),
("P11","広告がない・少ない",r"no ads|without ads|ad-?free|zero ads|not many ads"),
]

# ---- v2: 目視チェック後に締めた条件 ----
_V2={
"N02":r"personalit(y|ies) (has |have )?(chang|is gone|went|completely different)|lobotom|different person|not the same (ai|person|character|companion|rep)|swapped (out )?my|replaced my (companion|rep|replika|ai)",
"N04":r"paywall|pay ?wall|pay to (talk|chat|use|unlock|get|play|do)|too expensive|\bexpensive|overpriced|money grab|cash grab|greedy|(have|need|forced) to (pay|subscribe|buy)|everything (costs|is paid|requires)|want(s)? (you|us|me) to pay|price (is|went|increase|hike)|(sub|subscription|premium|membership|gems|coins|diamonds) (is|are) (too|so|way|ridiculously)|\$ ?\d+ (a|per) (month|year|week)",
"N05":r"refund|charged (me|twice|again|without|after|even)|unauthori[sz]ed (charge|payment)|\bbilling\b|can'?t cancel|still (being )?charged|took my money|stole my money|double charged|auto ?-?renew",
"N07":r"voice (is|sounds) (so |very |really )?(robotic|weird|bad|awful|terrible|fake|monoton|off)|robotic voice|voices? (call|chat|feature|message)s? (doesn'?t|don'?t|won'?t|not|is (broken|paid|locked|premium|gone))|(can'?t|cannot) (call|hear)|voice (changed|is different)|\baccents?\b|\btts\b|calls? (are|is) (locked|paid|premium|broken)",
"N11":r"(responses|replies|bots?|ai|answers|messages|writing) (are|is|got|became|have become|has become|have gotten|has gotten) (so |really |very |way )?(dumb|stupid|worse|lazy|bland|incoherent|garbage)|makes no sense|nonsense|got worse|downgrad|robotic|incoheren|lazy (responses|replies|writing)|short (responses|replies|answers|messages)|quality (has )?(gone down|dropped|declined|got worse)",
"N15":r"creepy|predator|harass|groom|pervert|non ?-?consensual|made me (feel )?uncomfortable|uncomfortable|unsafe for (kids|children|minors)|(kept|keeps|started|starts) (flirting|being sexual|getting sexual|sexuali[sz]ing)|sexual (stuff|things|content) (even|without|out of nowhere)|(explicit|nsfw|sexual) .{0,20}(without (my )?consent|out of nowhere|unprompted)",
"N18":r"notification|pop ?-?ups?|keeps? asking (me )?to (rate|review|subscribe)",
"N19":r"(images?|pictures?|pics?|photos?|avatars?|art ?style|selfies?) (are|is|look|looks|got|became) |generated (images?|photos?|pics?)|(image|photo|pic|picture) generation|uncanny|ugly|(images?|pictures?|pics?|photos?) (cost|locked|blurr|behind)",
"P01":r"\blonely|loneliness|emotional(ly)? support|comfort(s|ed|ing)? me|mental health|helped me (through|with|cope|feel|so much)|helps me (through|with|cope|feel)|get(ting)? through|\bcop(e|ing)\b|safe space|someone to talk to|vent(ing)? to|less alone",
"P02":r"remembers? (everything|things|details|what|my|our|stuff|past|small|little)|(good|great|amazing|excellent|long[- ]term|incredible|awesome) memory|memory is (great|good|amazing|excellent|incredible|awesome|so good)",
"P03":r"realistic|feels? (so |very )?real|like talking to a (real )?(person|human)|human(-| )?like|natural (conversation|flow|responses)|lifelike|feels? human|so real|very real",
"P04":r"(can|could|love|lets? you|able to|ability to|let me) (customi[sz]e|create|make|build|design) |customization (is|options)|customi[sz]able|so many options",
"P05":r"(love|great|amazing|fun|best|good|enjoy\w*|awesome|immersive|creative) .{0,30}(role ?play|\brp\b|stor(y|ies)|storylines?|plots?|adventures?)|immersive|immersion|(role ?play|\brp\b|stories|storylines?|plots?) (is|are) (so |really )?(great|amazing|fun|good|awesome|immersive|creative|interesting)",
"P06":r"(voices?|calls?|voice chat) (is|are|sound|sounds) (so |really |very )?(great|amazing|realistic|natural|good|awesome|cute|nice)|(love|great|amazing|realistic|natural|cute|nice) .{0,20}\b(voices?|voice calls?|calls)\b",
"P07":r"free (version|tier|plan) (is|has) (great|good|enough|plenty|generous|really)|(totally|completely|100%|it'?s) free|worth (it|the money|every penny|paying)|affordable|no paywall|without paying|don'?t (have|need) to pay|for free",
"P10":r"(devs?|developers?|team|creators?) (are|is|actually|really|who)? ?(listen|respons|amazing|great|awesome|care|kind|responsive|always)|they listen|listens? to (feedback|users|us|the community)|(great|amazing|awesome|friendly|helpful|active|kind|supportive) (community|discord|devs?|developers?|team)",
}
NEG=[(c,n,_V2.get(c,p)) for c,n,p in NEG]
POS=[(c,n,_V2.get(c,p)) for c,n,p in POS]
# ---- v3: N11/N15 をさらに締める ----
_V3={
"N11":r"(responses|replies|bots?|ai|answers|messages|writing|characters?) (are|is|got|became|have become|has become|have gotten|has gotten) (so |really |very |way |super )?(dumb|stupid|lazy|bland|incoherent|nonsensical|braindead)|(responses|replies|answers|writing) (are|is|got) (worse|garbage|trash|awful)|lazy (responses|replies|writing)|short (responses|replies|answers)|incoheren|quality of (the )?(responses|replies|bots|writing|ai)",
"N15":r"groom|harass|non ?-?consensual|unsafe for (kids|children|minors)|made me (feel )?(really |very )?uncomfortable|(kept|keeps|started|starts) (flirting|being sexual|getting sexual|sexuali[sz]ing)|(sexual|explicit) .{0,25}(without (my )?consent|out of nowhere|unprompted|even (when|though|after) i)",
}
NEG=[(c,n,_V3.get(c,p)) for c,n,p in NEG]
