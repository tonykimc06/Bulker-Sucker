<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>BULKER SUCKER  |  모기 vs 헬창</title>
<style>
@font-face{font-family:Black;src:url(data:font/ttf;base64,~FONT~)}*{box-sizing:border-box}body{background:#050815;color:#fff;margin:0;font:600 max(13px,1.68vmin) 'Malgun Gothic',sans-serif;overflow:hidden;user-select:none;--yellow:#ffdb39;--ice:#46d5ff;--fire:#ff4455;--edge:#323951;--panel:#0d1323}button,select,input{font:inherit;color:inherit;cursor:pointer}button{background:transparent;border:0;transition:filter .15s,transform .15s}button:hover{filter:brightness(1.24);transform:translateY(-2px)}button:active{transform:translateY(1px)}button:focus-visible{outline:3px solid white;outline-offset:3px}[hidden]{display:none!important}h1,h2,h3,p{margin:0}b,strong{font-weight:900}em{font-style:normal;color:var(--yellow)}.fill,#arena,#home,#hud,#shade,#pause,#end,#wait{position:fixed;inset:0}#arena{display:block;width:100%;height:100%}
:root{color-scheme:dark}
#end,#wait{background:radial-gradient(ellipse at top,#798978,#33362b)}
#end:before,#wait:before{content:'';position:absolute;inset:0;pointer-events:none}
kbd{display:inline-block;padding:.18em .48em;border:1px solid #ffffff38;border-radius:.3em;background:#171e2b;color:white;font:bold .94em system-ui;margin-right:.3em}
/* Title art stays independent of the focusable menu and the original logo. */
#home{--ink:#fff9ef;--orange:#ec2d29;--pad:5vw;background:#080a10;overflow:hidden}
.titleArt,#titleScreen,#selectScreen{position:absolute;inset:0;width:100%;height:100%}
.titleArt{object-fit:cover;object-position:40% 50%;pointer-events:none}
#home button{transform:none;filter:none}
#home button:focus-visible{outline:2px solid white;outline-offset:4px}
#titleScreen{--logo:min(38.1vw,68vh);--edge:6vw;background:linear-gradient(0deg,#03050ce3,transparent 22%),linear-gradient(90deg,#02040b40,transparent 41%);isolation:isolate}
#brandStack{position:absolute;width:var(--logo);left:calc(4vw - .102 * var(--logo));top:calc(6.4% - .079 * var(--logo));filter:drop-shadow(0 .48vh .6vh #0004);pointer-events:none}
.titleMenu{position:absolute;top:39.05%;left:var(--edge);display:grid;grid-template-rows:11vh repeat(3,9.4vh);align-items:stretch;justify-items:start}
.titleMenu button{display:flex;align-items:center;position:relative;isolation:isolate;min-width:9em;margin-left:-.76em;padding:0 0 0 .76em;white-space:nowrap;color:#fff9ef;font:normal min(2.98vw,5.36vh)/1 Black,sans-serif;letter-spacing:-.019em;text-shadow:0 .083em .045em #130a09d9,0 .08em .28em #000a;text-align:left}
.titleMenu span{pointer-events:none;position:relative;display:block;transition:transform .16s ease-out;transform-origin:left center;padding-top:.12em}
.titleMenu .current{color:white;z-index:1}
.titleMenu .current span{transform:translateX(1.04em) skewX(-9deg) scale(1.19);text-shadow:0 .082em .025em #640908c7,0 .12em .16em #64090875}
.titleMenu .current span:before{content:'';position:absolute;z-index:-1;inset:-.32em -1.47em -.36em -1.62em;background:url(data:image/svg+xml;base64,~BRUSH~) center/100% 100% no-repeat;transform:skewX(9deg);animation:paintIn .15s ease-out}
.titleMenu .current span:after{content:'';position:absolute;left:-.93em;top:.29em;width:.55em;height:.64em;background:#fffcf4;clip-path:polygon(3% 0,100% 50%,3% 100%);transform:skewX(9deg)}
.titleMenu button:active span{filter:brightness(.88)}
.titleMenu .current:focus-visible{outline:none}
@keyframes paintIn{from{clip-path:inset(0 83% 0 0)}to{clip-path:inset(0)}}
/* A few chalk flecks drift in the light, leaving the title illustration still. */
@media(min-aspect-ratio:6/5) and (prefers-reduced-motion:no-preference){
 #home:not(.steady) #titleScreen:before,#home:not(.steady) #titleScreen:after{
  content:'';position:absolute;pointer-events:none;left:43%;top:42%;width:.22vmin;height:.22vmin;border-radius:50%;
  box-shadow:1vw -14vh 1px #ffecd2,4vw -18vh 0 #fff,2vw -7vh 1px white,-8vw 1vh 1px #ffdcaf,19vw 10vh 2px .5px #ffdcaf,16vw 20vh 1px white,26vw 23vh 1px #ffe7c5,23vw 28vh 2px .5px white,18vw 33vh 1px #ffdcaf,12vw 4vh 1px white,-5vw 5vh 1px white;
  animation:chalk 5.8s ease-in-out infinite both
 }
 #home:not(.steady) #titleScreen:after{animation-delay:-3.2s;animation-duration:7.3s;left:46%;top:47%}
 @keyframes chalk{0%{opacity:0;transform:translate(-2vw,4vh)}42%{opacity:.9}100%{opacity:0;transform:translate(2vw,-7vh)}}
}
.titleTools{position:absolute;left:var(--edge);right:3.5vw;bottom:3.4%;display:flex;align-items:center;gap:1.72em;font:750 clamp(12px,1.95vmin,27px)/1 system-ui,sans-serif;letter-spacing:-.02em}
.titleTools button,.mast button,.kitBtn{display:flex;align-items:center;gap:.57em;padding:.6em 0;font-weight:750}
.titleTools button{color:#fff9f0e0;text-shadow:0 .1em .3em #000;transition:color .15s}
.titleTools svg,.mast svg,.setup svg{width:1.32em;height:1.32em;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
.titleTools svg{filter:drop-shadow(0 .08em .15em #0007)}
#sound{margin-left:auto}
.titleTools #sound,.titleTools #full{justify-content:center;width:2em;min-height:2em}
.titleTools #full{margin-left:-.8em}
.titleTools button:hover,.mast button:hover,.kitBtn:hover,.matchBtn:hover{color:#ff7163}
@media(min-aspect-ratio:2/1){
 .titleArt{object-position:50% 39%}
 #titleScreen{--edge:7vw}
 #brandStack{left:calc(var(--edge) - .148 * var(--logo))}
}
@media(max-aspect-ratio:4/3){
 .titleArt{height:75vw;mask-image:linear-gradient(black 87%,transparent)}
}
@media(max-aspect-ratio:6/5){
 #titleScreen{--logo:min(79vw,41vh);background:linear-gradient(0deg,#080a11 0%,#0b0d16 41%,transparent 70%)}
 .titleArt{height:59%;object-position:73% 50%;mask-image:none}
 #brandStack{top:calc(37.5% - .08 * var(--logo));left:50%;transform:translateX(-51.5%)}
 .titleMenu{top:57%;left:0;right:0;justify-items:center;grid-template-rows:repeat(4,7.6vh)}
 .titleMenu button{justify-content:center;font-size:min(7.1vw,3.8vh);margin:0;padding:0}
 .titleMenu span{transform-origin:center}
 .titleMenu .current span{transform:translateX(.44em) skewX(-9deg) scale(1.12)}
 .titleTools{bottom:1.1%;right:6vw;font-size:min(3.4vw,2.3vh);gap:1.4em}
 .titleTools button{min-height:3em}
}
@media(max-aspect-ratio:3/5){
 .titleArt{height:min(48%,96vw);object-position:68% 50%;mask-image:linear-gradient(black 78%,transparent)}
 #titleScreen{background:linear-gradient(0deg,#080a11 0%,#0b0d16 52%,transparent 70%)}
 #brandStack{top:calc(36% - .08 * var(--logo))}
 .titleMenu{top:54.5%;grid-template-rows:repeat(4,7.8vh)}
}
@media(prefers-reduced-motion:reduce){#home *{transition:none!important;animation:none!important}.titleMenu .current span:before{animation:none}}
#home.steady .titleMenu span,#home.steady .titleMenu span:before{transition:none;animation:none}

/* Choose a side after entering the arena or training. */
#selectScreen{display:grid;grid-template-rows:13% 1fr 18%;padding:0 var(--pad);background:linear-gradient(#0c0d14ed,#080a13df 52%,#090910f7);color:var(--ink);letter-spacing:-.02em;font:700 clamp(13px,1.9vmin,24px) system-ui,sans-serif}
.mast,.choiceBrand,.setup,#play,.matchBtn,.chosen .picked{display:flex;align-items:center}
.mast,.setup{justify-content:space-between}
.mast{position:relative}
.mast h2{position:absolute;left:50%;transform:translateX(-50%);font:normal 3.4vmin Black}
.choiceBrand{width:min(28vmin,30vw);aspect-ratio:6.2;justify-content:center;overflow:hidden}
.choiceBrand img{width:105%;flex:none}
.miniBrand{background:var(--brand-art) center/105% auto no-repeat;width:24vmin;aspect-ratio:6.2;margin:0 auto .8em}
#duel{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:1.25vw;min-height:0}
.side{position:relative;isolation:isolate;overflow:hidden;border-radius:2.8vmin;background:radial-gradient(ellipse at 55% 40%,#464651e8,#1d2029f7);text-align:left}
.side#mos{background:radial-gradient(ellipse at 52% 40%,#55313de8,#29191ef7)}
.side:after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px #ffffff1c;transition:box-shadow .2s}
.side:hover:after{box-shadow:inset 0 0 0 2px #ffffff78}
.side.chosen:after{box-shadow:inset 0 0 0 max(3px,.55vmin) var(--orange)}
.side:before{content:'';position:absolute;bottom:16%;width:59%;left:20.5%;height:8%;background:radial-gradient(ellipse,#0009,transparent 68%)}
#mos:before{opacity:.64}
.side canvas{position:absolute;left:50%;top:3%;transform:translateX(-50%);width:97%;height:81%;object-fit:contain;filter:drop-shadow(.7vmin 1.3vmin 1.3vmin #15211726);transition:transform .32s}
#mos canvas{top:6%;height:74%}
.side:hover canvas{transform:translateX(-50%) scale(1.035)}
.side .word{position:absolute;top:12%;width:100%;left:0;text-align:center;color:#fffbf311;font:italic min(11.5vw,20vh)/1 Impact,Black,sans-serif;letter-spacing:-.055em}
.bio{position:absolute;bottom:5%;left:7%;display:flex;flex-direction:column;gap:.55vmin}
.bio strong{font:normal min(5.4vmin,4.3vw)/1.14 Black;letter-spacing:-.05em}
.trait{font-size:min(1.85vmin,1.47vw);color:#e2dfe1;letter-spacing:-.03em}
.picked{display:none;position:absolute;right:5.5%;top:5%;color:white;background:var(--orange);font-size:1.75vmin;padding:.5em .85em;border-radius:2em;gap:.4em}
.picked svg{width:1.2em;height:1.2em;stroke:currentColor;fill:none;stroke-width:3}
.vs{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%) rotate(-7deg);width:8.7vmin;aspect-ratio:1;display:grid;place-items:center;border-radius:50%;background:#11121b;border:2px solid #ffffff3a;color:#fff;font:italic 4vmin/1 Impact,Black;pointer-events:none}
.setup{display:grid;grid-template-columns:1fr auto 1fr;gap:2vw}
.matchBtn{gap:.8em;text-align:left;justify-self:start}
.matchBtn small{display:block;color:#c7c3c1;font-size:.84em;margin-bottom:.33em}
.matchBtn svg{width:1em}
.kitBtn{grid-column:3;justify-self:end}
#play{grid-column:2;background:var(--orange);color:white;justify-content:center;gap:2.3em;width:clamp(210px,28vw,540px);height:clamp(44px,9.4vh,110px);border-radius:1.45vmin;font:normal clamp(20px,3.5vmin,48px) Black;letter-spacing:-.045em}
#home #play:hover{background:#fa4035;box-shadow:0 .5em 1em #e53b293a}
#play svg{width:1em}
.lobbyMenu{position:absolute;z-index:4;display:grid;padding:.6em;background:#1a1a25;color:var(--ink);box-shadow:0 1em 4em #06051182;border-radius:1em;border:1px solid #ffffff30}
.lobbyMenu button{display:flex;align-items:center;gap:.75em;padding:.8em 1em;border-radius:.55em}
.lobbyMenu button:hover{background:#4b4b57}
#matchMenu{bottom:15.5%;left:var(--pad);padding:1.55em;gap:.8em}
.segments,.styleTabs{display:flex;gap:.35em}
.segments button{flex:1;justify-content:center;white-space:nowrap;background:#30303b}
.segments [aria-pressed=true]{background:#d82321;color:white}
#difficulty{margin-bottom:.3em}
#dialog a.primary{text-decoration:none;background:#de2926;color:white}
#roomRoles button{padding:.55em 1em;border-radius:.35em}
@media(max-aspect-ratio:1/1){
 #selectScreen{grid-template-rows:10% 1fr 18%;--pad:4vw}
 #duel{grid-template-columns:1fr;grid-template-rows:1fr 1fr;gap:1.4vh}
 .vs{top:50%;width:11vmin;font-size:5vmin}
 .side canvas,#mos canvas{width:58%;left:65%;height:92%;top:4%}
 .side:before{left:35%;bottom:5%}
 .side .word{font-size:20vw}
 .bio{top:38%;bottom:auto;left:5%;max-width:30%}
 .bio strong{font-size:7.2vw}.trait{font-size:3vw;word-break:keep-all}
 .picked{font-size:2.8vw;left:5%;right:auto;top:9%}
 .setup{grid-template-columns:1fr 1fr;grid-template-rows:46% 54%;gap:0;font-size:min(3.4vw,2vh)}
 #play{grid-column:1/-1;grid-row:2;width:100%;height:8vh;align-self:start}
 .mast h2{font-size:5vw}
 .mast button{font-size:3.1vw}
 .kitBtn{grid-column:2;grid-row:1}
 #matchMenu{bottom:16.7%}
}
.primary,.secondary{display:inline-flex;align-items:center;justify-content:center;min-height:max(44px,5.6vmin);padding:1.2vmin 2.8vmin;background:var(--yellow);color:#090b10;border-radius:.6vmin;font-size:max(14px,1.96vmin);font-weight:900;letter-spacing:-.035em}
.secondary{background:#212734;border:1px solid #ffffff18;color:#f0f4ff}
#shade,#pause,#end,#wait{display:grid;place-items:center;z-index:20;background-color:#030710b8;backdrop-filter:blur(9px)}
#shade{z-index:30}#end:before,#wait:before{background:#030610ce;backdrop-filter:blur(12px)}
.panel{position:relative;width:min(550px,90vw);max-height:89vh;padding:clamp(21px,4.3vmin,54px);border-radius:1.5vmin;border:1px solid #333b4b;background:linear-gradient(135deg,#171c28,#0d1018 75%);box-shadow:0 3vmin 10vmin #0009;overflow:auto;scrollbar-color:#414b60 transparent;font-size:clamp(13px,1.82vmin,20px);letter-spacing:-.02em}
.panel.centered{text-align:center}
.panel:has(#sense){width:min(580px,92vw);font-size:clamp(12px,1.86vmin,18px);padding-block:3.1vmin}
.panel:has(#sense) .row{padding-block:.61vmin;min-height:5.2vmin}
.panel:has(#sense) select{padding:.42em .8em}
.panel:has(#sense) p{font-size:.94em;color:#9da9ba;margin-top:.78em}
.panel:has(.guide){width:min(1000px,94vw)}
.panel h2{font:normal max(25px,4vmin)/1.23 Black;letter-spacing:-.035em;margin:.4em 0 .65em}
.panel h3{font:normal max(17px,2.42vmin) Black;color:var(--ice);margin:0 0 .5em}
.panel p,.panel li{line-height:1.77;color:#c9d0de;word-break:keep-all}
.panel p+p{margin-top:1em}
.panel .close{position:absolute;right:2.35vmin;top:2.35vmin;font:normal max(22px,3vmin)/1 Arial;width:1.48em;height:1.48em;color:#cbd2df;background:#ffffff0b;border:1px solid #ffffff19;border-radius:.25em}
.flex{display:flex;gap:1.12vmin;justify-content:center;flex-wrap:wrap;margin-top:3.1vmin}
.guide{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:2vmin}
.guide section{padding:2vmin;background:#0a0e18;border-radius:.8vmin;border:1px solid #ffffff10}
.row{display:flex;justify-content:space-between;min-height:5.45vmin;gap:1em;padding:.86vmin 0;border-bottom:1px solid #ffffff14;align-items:center}
.row:last-child{border-bottom:0}.row select,.row input[type=text]{border:1px solid #3c4354;padding:.63em .9em;background:#0b1019;color:#fff;border-radius:.45em;min-width:8.4em}
.row input[type=range]{width:45%}.row input{accent-color:var(--yellow)}.row input[type=checkbox]{appearance:none;background:#383f50;padding:.21em;width:2.62em;border-radius:2em;margin:0;transition:background .2s}
.row input[type=checkbox]:before{content:'';display:block;width:1.08em;height:1.08em;background:#fff;border-radius:50%;transition:transform .17s}
.row input[type=checkbox]:checked{background:var(--yellow)}
.row input[type=checkbox]:checked:before{transform:translateX(1.12em);background:#0b0e14}
.overline{font:italic max(13px,1.9vmin) Impact,Black;letter-spacing:.1em;color:var(--yellow)}
@media(max-width:680px){.guide{grid-template-columns:1fr}.panel{border-radius:12px}.flex button{flex-grow:1}}
#hud{pointer-events:none;text-shadow:1px 2px 3px #010312;font-weight:800;--own:var(--ice);--foe:var(--fire)}#hud.m{--own:var(--fire);--foe:var(--ice)}.glass{background:#070e20e8;border:1px solid #9cacd539;padding:1vmin 1.6vmin}
#health,#enemy{position:absolute;top:3%;width:32vw;left:3%;border-left:5px solid var(--own);transform:skew(-7deg)}#enemy{left:auto;right:3%;border:1px solid #9cacd539;border-right:5px solid var(--foe);transform:skew(7deg)}.hpTitle{display:flex;justify-content:space-between;align-items:center;font:2.65vmin Black}.hpTitle b{font:2.65vmin Impact;letter-spacing:.05em}.bar{background:#34405b;height:1.4vmin;position:relative;overflow:hidden}.bar i{display:block;background:var(--own);height:100%;transition:width .1s}#enemy i{background:var(--foe);float:right}#timer{position:absolute;top:2%;left:50%;transform:translateX(-50%);text-align:center;min-width:18vmin;clip-path:polygon(0 0,100% 0,91% 100%,9% 100%)}#time{font:italic 4.5vmin Impact}#area{color:#ffd937;font-size:1.6vmin}
#progress{position:absolute;left:2.4%;bottom:4%;width:22vmin;font-size:1.62vmin}.prow{display:flex;justify-content:space-between;margin:.5vmin 0;align-items:center}.pips{display:flex;gap:.36vmin}.pips i{width:2.4vmin;height:.9vmin;background:#3b4762}.pips i.on{background:var(--own)}#skills{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);display:flex;gap:.65vmin}.skill{min-width:8.7vmin;white-space:nowrap;text-align:center;border-bottom:.36vmin solid var(--own);font-size:1.62vmin;padding:.83vmin}.skill b{display:block;color:var(--yellow);margin-bottom:.5vmin}.skill.muted{opacity:.58}
#prompt,#notice,#training,#warn{position:absolute;left:50%;transform:translateX(-50%);text-align:center;white-space:nowrap}#prompt{bottom:17%;font-size:2.05vmin;border-bottom:3px solid var(--yellow)}#notice{top:20%;font:italic 3.6vmin Black;color:var(--yellow);text-shadow:0 3px 1px black,0 0 12px #060711}#warn{top:13.6%;color:#ffdc66}#training{bottom:26%;background:#071022d9;padding:.9vmin 1.7vmin}#training:empty,#prompt:empty{display:none}
#enemyTag{position:absolute;left:0;top:0;will-change:transform;transform:translate(-50%,-100%);font-size:1.6vmin;text-align:center;color:white;white-space:nowrap;background:#0a0d1bda;padding:.48vmin .95vmin;border-top:3px solid var(--foe)}#enemyTag:after{content:'';position:absolute;bottom:-.88vmin;left:42%;border-top:.9vmin solid var(--foe);border-inline:.7vmin solid transparent}
#cross{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:2.55vmin;height:2.55vmin;border:2px solid white;border-radius:50%;box-shadow:0 0 4px #000;display:grid;place-items:center}#cross:before{content:'';height:4px;width:4px;border-radius:50%;background:white}
#timing{position:absolute;top:53%;left:50%;transform:translate(-50%,-50%);width:46vw;text-align:center;padding:2.5vmin}#exercise{font:3.8vmin Black}#rail{height:3.5vmin;margin:2vmin 0;background:#354463;position:relative}#zone,#needle{height:100%;position:absolute;top:0;background:#37d89d}#needle{background:white;width:5px;box-shadow:0 0 12px #fff;top:-20%;height:140%}#cue{font:2.7vmin Black;color:var(--yellow)}#map{position:absolute;inset:50% auto auto 50%;width:74vmin;transform:translate(-50%,-50%);background:#050f20e8;padding:1.7vmin;pointer-events:auto;text-align:center}#radar{width:58vmin;height:58vmin;margin:1vmin;cursor:crosshair}#corner{position:absolute;right:2.3%;bottom:4%;text-align:right;font-size:1.58vmin;line-height:1.85}#flash{position:absolute;inset:0;pointer-events:none}#count{position:absolute;top:33%;left:50%;transform:translateX(-50%);text-align:center;font:italic 4vmin Black;color:var(--yellow)}#count b{font:italic 12vmin Impact;display:block;color:white}
@media(max-aspect-ratio:5/4){#corner{display:none}}

/* Match presentation */
#hud{background:radial-gradient(ellipse at 50% 44%,transparent 47%,#04091b41 78%,#010414ba 120%),linear-gradient(#03071e6b,transparent 20%,transparent 76%,#02051788)}
#health,#enemy{top:3.1%;width:35.7%;left:2.4%;height:8.5vmin;min-height:46px;border:0;background:linear-gradient(90deg,#040918f7,#0a1326da);padding:1vmin 1.6vmin 1vmin 10.8vmin;clip-path:polygon(0 0,100% 0,97% 100%,0 100%);transform:none;box-shadow:inset 0 2px #ffffff32}
#enemy{left:auto;right:2.4%;padding:1vmin 10.8vmin 1vmin 1.6vmin;clip-path:polygon(0 0,100% 0,100% 100%,3% 100%);background:linear-gradient(270deg,#040918f7,#0a1326da)}
.portrait{position:absolute;top:0;left:0;width:9.8vmin;height:100%;background-color:#0b162e;background-image:var(--portrait-h);background-size:cover;background-position:center;clip-path:polygon(0 0,100% 0,81% 100%,0 100%);border-left:.6vmin solid var(--own);filter:saturate(1.13)}
.portrait.bug{background-image:var(--portrait-m)}
#enemy .portrait{left:auto;right:0;clip-path:polygon(0 0,100% 0,100% 100%,19% 100%);border-right:.6vmin solid var(--foe);border-left:none}
.hpTitle{font:italic 2.7vmin Black;height:3.35vmin;margin-bottom:.55vmin}.hpTitle b{font:italic 2.65vmin Impact;letter-spacing:.03em}
.hpTitle b small{color:#aab9d0;font-size:78%}.hpTitle span small{font:1.6vmin Impact;color:var(--own);margin-inline:1.2vmin;letter-spacing:.08em}
#enemy .hpTitle{flex-direction:row-reverse}#enemy .hpTitle span{display:flex;flex-direction:row-reverse;align-items:center}#enemy .hpTitle span small{color:var(--foe)}
#health .bar,#enemy .bar{height:1.95vmin;transform:skew(-12deg);box-shadow:inset 0 0 1px 1px #fff2;background:#27344b}
#enemy .bar{transform:skew(12deg)}.bar i{background:linear-gradient(160deg,#d9ffff 0%,var(--own) 32%,var(--own) 75%,color-mix(in srgb,var(--own) 78%,#fff) 100%)}#enemy .bar i{background:linear-gradient(200deg,#fff 0%,var(--foe) 30%,var(--foe))}
#enemy .bar:after,#health .bar:after{content:'';inset:0;position:absolute;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 2px),#04091b70 calc(10% - 2px) 10%);box-shadow:inset 0 3px #ffffff4a}
#timer{top:1.7%;min-width:19vmin;background:#060b1bf2;border:0;border-top:.38vmin solid var(--yellow);padding:.46vmin 1vmin 1vmin;clip-path:polygon(0 0,100% 0,90% 91%,50% 100%,10% 91%)}
#time{font-size:4.8vmin;letter-spacing:.04em}#area{letter-spacing:.1em;font-size:1.53vmin}
#progress,#corner{bottom:3.2%}#progress{width:22.7vmin;padding:1.12vmin 1.42vmin;background:linear-gradient(90deg,#060c1cf5,#0a1226bd);border:0;border-left:.39vmin solid var(--own);border-top:1px solid #ffffff40}
#progress:before{content:'근육 성장';color:var(--own);letter-spacing:.07em;display:block;font:italic 1.95vmin Black;margin-bottom:.75vmin}
.m #progress:before{content:'증강 · 장비'}.prow{font-size:1.53vmin;line-height:1.34}.pips{transform:skew(-13deg)}.pips i{background:#38445c;width:2.65vmin;height:.93vmin}
#skills{bottom:3.2%;gap:.7vmin}.skill{position:relative;border:none;border-bottom:.34vmin solid var(--own);padding:1.1vmin .35vmin .68vmin;min-width:9.3vmin;box-shadow:inset 0 1px #ffffff49;display:flex;flex-direction:column;align-items:center;background:linear-gradient(#17233bf5,#070c1df0);clip-path:polygon(10% 0,100% 0,100% 91%,90% 100%,0 100%,0 9%);line-height:1.35}
.skill svg{width:3.4vmin;height:3.4vmin;display:block;color:#fbfcff;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none;margin-bottom:.36vmin}
.skill b{margin:0;color:#ffdf54;font-size:1.5vmin}.skill span{font-size:1.56vmin;font-weight:700;color:#eaf2ff}.skill.muted{opacity:.7}.skill.muted svg{color:#a9b5ce}.skill.muted b{color:#fff}.skill.cool{background:linear-gradient(to top,#112942 0 var(--cool),#060a16 var(--cool) 100%)}
#corner{font-size:1.52vmin;color:#d6e2f3;line-height:2.14}#corner kbd{background:#080f23c9}
#prompt{bottom:17.1%;padding:.89vmin 1.72vmin;font-size:1.86vmin;background:#060b1cef;clip-path:polygon(1vmin 0,100% 0,calc(100% - 1vmin) 100%,0 100%);border:0;border-bottom:.3vmin solid var(--yellow)}
#training{bottom:24.5%;font-size:1.76vmin}
#enemyTag{border-top:0;border-left:.34vmin solid var(--foe);padding:.45vmin .91vmin;background:#030817e8;font-size:1.57vmin;font-weight:700;letter-spacing:.03em}#enemyTag:after{left:46%}
#cross{border:none;box-shadow:none;width:3.5vmin;height:3.5vmin;background:linear-gradient(white,white) center top/2px 25% no-repeat,linear-gradient(white,white) center bottom/2px 25% no-repeat,linear-gradient(white,white) left center/25% 2px no-repeat,linear-gradient(white,white) right center/25% 2px no-repeat;filter:drop-shadow(0 1px 2px #01010d);transition:transform .12s}
#casting{position:absolute;top:54%;left:50%;transform:translateX(-50%);width:16vmin;text-align:center;font-size:1.56vmin;color:white}#casting div{background:#050d20db;padding:.5vmin .85vmin .76vmin;clip-path:polygon(.65vmin 0,100% 0,calc(100% - .65vmin) 100%,0 100%);margin-bottom:.3vmin}#casting i,#casting b{display:block;height:.49vmin}#casting i{background:#344361;margin-top:.45vmin}#casting b{background:#ffda38;box-shadow:0 0 7px #ffc713aa}#cross.hot{transform:translate(-50%,-50%) rotate(45deg) scale(1.22);filter:drop-shadow(0 0 4px #ffb401)}#cross.hot:before{background:#ffe23c}
#timing{top:53%;background:linear-gradient(110deg,#070e20fa,#0b1731e8);border:1px solid #8bbef244;border-top:.38vmin solid var(--ice);clip-path:polygon(1.8vmin 0,100% 0,100% calc(100% - 1.8vmin),calc(100% - 1.8vmin) 100%,0 100%,0 1.8vmin)}
#needle{z-index:2}#zone:after{content:'';position:absolute;top:0;left:37.77778%;width:24.44444%;height:100%;background:#ffeb70;box-shadow:0 0 20px #f7d92d80}
#rail{height:3.15vmin;transform:skew(-8deg);background:repeating-linear-gradient(90deg,#2d3c56 0 calc(5% - 1px),#52617b calc(5% - 1px) 5%)}#rail:after{content:'';position:absolute;left:calc(var(--goal,58%) - .67vmin);top:-1.14vmin;border-inline:.67vmin solid transparent;border-top:.9vmin solid #ffee85}
#cue{font:2.18vmin Black;display:flex;align-items:center;justify-content:center;gap:1.65vmin}#cue span{width:15vmin;text-align:left}#cue span:first-child{text-align:right}.keycap{font:900 3.9vmin Arial;color:#06152b;background:#f2f7ff;box-shadow:0 .43vmin #90aed0,inset 0 0 0 .2vmin #fff;border-radius:.95vmin;text-shadow:none;display:grid;place-items:center;width:6.5vmin;height:5.9vmin}.keycap.active{background:#ffe344;box-shadow:0 .42vmin #b98700,0 0 2.4vmin #ffd50066}#exercise{font:italic 3.5vmin Black}#combo{color:#a8bfdb;font-size:1.65vmin;margin-top:.85vmin}
#impact{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4}
#impact>div{position:absolute;left:0;top:0;white-space:nowrap;font:normal clamp(17px,3.9vmin,48px)/1.1 Black,sans-serif;color:#fff9de;-webkit-text-stroke:.16em #141320;paint-order:stroke fill;text-shadow:.04em .08em #d82632}
#impact .headshot{color:#ffda5b}
#impact .guarded{color:#92ecff;font-size:clamp(15px,3.1vmin,38px)}
#notice{top:17.5%;font-size:3.5vmin;paint-order:stroke fill;-webkit-text-stroke:.62vmin #060a18}#warn{top:13.5%}
#count{color:#ffdf41;text-shadow:.35vmin .4vmin #060814;-webkit-text-stroke:.7vmin #070919;paint-order:stroke fill}#count b{font-size:14vmin}
#end .panel{border-top-color:var(--yellow)}#end h2{font-size:7.1vmin;line-height:1.12;transform:rotate(-3deg);text-shadow:.28vmin .3vmin #070b19}.record{color:#ffda4d;margin:.35vmin 0 1vmin}
#end .panel,#pause .panel,#shade .panel{animation:openUp .2s ease-out}
@keyframes openUp{from{opacity:0;transform:translateY(1.5vh) scale(.98)}to{opacity:1;transform:none}}
#map{background:#071224f5;border:1px solid #68bdff89;border-top:4px solid var(--ice)}
#map>div{font-size:1.7vmin;line-height:1.6}#map .legend{color:#9fb7d8;font-size:1.6vmin}
#hud.steady *{animation-duration:.01ms!important}
@media(max-aspect-ratio:5/4){.skill{min-width:7.85vmin}#progress{width:19vmin}.pips i{width:1.9vmin}#health,#enemy{width:38%;padding-inline:1.7vmin}.portrait{display:none}}
@media(max-height:500px){#health,#enemy{min-height:0}.hpTitle span small{display:none}}
/* A compact timing strip keeps both hands and the bar visible. */
#hud.lifting #skills,#hud.lifting #corner,#hud.lifting #training{display:none}
#hud.lifting #timing{top:auto;bottom:2.5%;left:50%;transform:translateX(-50%);width:min(58vw,76vmin);padding:1.32vmin 2.4vmin;display:grid;grid-template-columns:1fr auto;align-items:center;gap:.8vmin 1vmin}
#hud.lifting #exercise{font-size:2.55vmin;text-align:left}
#hud.lifting #cue{grid-column:2;grid-row:1;gap:1vmin;font-size:1.86vmin}
#hud.lifting #cue span{width:auto}
#hud.lifting .keycap{font-size:2.8vmin;min-width:4.7vmin;padding:.18vmin 1vmin}
#hud.lifting #rail{grid-column:1/-1;grid-row:2;height:2.1vmin;margin:.6vmin 0 0}
#hud.lifting #combo{grid-column:1/-1;margin:0;font-size:1.42vmin}
#hud.lifting #prompt{left:auto;right:2.5%;transform:none;bottom:4%;font-size:1.65vmin}
#hud.lifting #notice{top:16%;font-size:2vmin}
#condition{position:absolute;top:13.5%;left:2.6%;text-align:left;font:1.8vmin Black;display:flex;gap:.55vmin;flex-direction:column;align-items:flex-start}
#condition b{display:block;background:#230e23e8;border-left:.35vmin solid #ff4160;color:#ffbbbf;padding:.55vmin 1.12vmin}
#condition b.chill{background:#091f38e8;color:#a0eeff;border-color:#54d9ff}
#progress .swollen{color:#ff7587}
@media(max-aspect-ratio:5/4){#hud.lifting #timing{width:72vw}#hud.lifting #progress{display:none}#hud.lifting #prompt{bottom:21%}}
#casting.grabbing{width:24vmin}
#casting .catchBar{border-top:.24vmin solid var(--yellow);background:#141326ed;padding:.8vmin 1.2vmin 1.1vmin;font-weight:900;color:#fff1ad}
#casting .catchBar i,#casting .catchBar b{height:.72vmin}
#hud.m #casting .catchBar{color:#fff;border-color:#ff465c;background:#420a22ef}
#hud.m #casting .catchBar b{background:#ff5365;box-shadow:0 0 8px #ff3c43}
#combo strong{color:#ff9b9f}#rail.drained{outline:1px solid #ff5875aa;box-shadow:0 0 1.4vmin #ee174833}#rail.drained #zone{box-shadow:0 0 1.1vmin #32ffbb77}
#threat{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 7vmin #ff623960;border:.27vmin solid #ff883455}
#threat.direct{box-shadow:inset 0 0 13vmin #ff1534a6;border-color:#ff4056}
#hud.m #casting.danger{top:23%;width:34vmin;z-index:6;pointer-events:none;filter:drop-shadow(0 .5vmin 1vmin #15011885)}
#hud.m #casting.danger.mapped{top:12%}
#hud.m #casting.danger .catchBar{background:linear-gradient(105deg,#461518f7,#261221f7);border-top:.42vmin solid #ffa45a;padding:1vmin 2vmin 1.24vmin}
#hud.m #casting.danger.direct .catchBar{border-color:#ff3b56;background:linear-gradient(110deg,#9e102aff,#340c23f7)}
#casting.danger strong{font-size:2.4vmin;line-height:1.25;font-variant-numeric:tabular-nums}#casting.danger em{display:inline-grid;place-items:center;color:#5d0922;background:#ffdb71;font:italic 2.3vmin Black;width:2.65vmin;height:2.65vmin;border-radius:50%}
#casting.danger small{display:block;font-size:1.72vmin;color:#ffe7bf;padding:.52vmin 0 .33vmin}#hud.m #casting.danger .catchBar b{background:linear-gradient(90deg,#ff2848,#ffab66)}
#casting.throwing{width:23vmin;left:calc(50% + 24vmin);top:51%}#casting.throwing strong{display:block;color:#ffdf44;font-size:2.1vmin;padding:.22vmin}#casting.throwing small{font-size:1.48vmin;display:block;padding-bottom:.23vmin}#casting.throwing i,#casting.throwing b{height:.71vmin}
#map #kidList{display:flex;justify-content:center;gap:.65vmin;align-items:center;height:4.5vmin;margin:.7vmin auto .1vmin;color:#b9d6f3;font-weight:700}
#kidList button{font:800 1.85vmin/1 system-ui;letter-spacing:0;color:#eaf6ff;background:#1c3552;border:1px solid #5686a7;min-width:4.15vmin;height:4vmin;padding:.45vmin .82vmin;clip-path:none;border-radius:.45vmin}
#kidList button[aria-pressed="true"]{background:#ffe459;color:#1a1931;border-color:#ffc734}#kidList button:hover{outline:2px solid white;filter:brightness(1.12)}
#map{max-height:96vh}#radar{display:block;margin:1vmin auto}

#hud.mapping{background:radial-gradient(ellipse at 55% 38%,#182b47,#060d1e 75%);background-color:#060d1e}
#hud.mapping :is(#progress,#corner,#skills,#prompt,#training,#notice,#condition,#impact){display:none}
#hud.mapping #casting,#hud.mapping #warn,#hud.mapping #threat{z-index:7}
#hud.mapping #warn{top:auto;bottom:1%}
#map{--size:min(58vh,44vw);top:54%;width:auto;max-width:98vw;max-height:none;display:flex;align-items:center;gap:2vmin;background:transparent;border:0;padding:0;filter:drop-shadow(0 .7vmin 3vmin #0006)}
#map section{width:calc(var(--size) + 3.4vmin);flex-shrink:0;padding:1.45vmin 1.6vmin;border:1px solid #385778;border-top:.4vmin solid #5adaff;background:linear-gradient(140deg,#132842,#091529 68%);text-align:left}
#map header,.camInfo,.camHelp{display:flex;align-items:center;justify-content:space-between;gap:.7vmin}
#map header{font-size:1.72vmin;color:#ffdc51;white-space:nowrap}
#map strong{font-size:2.15vmin;color:#eff9ff;font-style:italic}
#map #kidList,#channels{display:flex;align-items:center;justify-content:center;gap:.65vmin;margin:1vmin 0 .5vmin;font-size:1.55vmin}
#map button{font:800 1.8vmin/1 system-ui;letter-spacing:0;min-width:4vmin;height:3.9vmin;background:#182f4c;color:#d9edff;border:1px solid #476a8d;border-radius:.35vmin;padding:0 .8vmin;clip-path:none}
#map button:hover{border-color:white}
#map #kidList button[aria-pressed=true]{color:#101734;background:#ffdf45;border-color:#fff6b0}
#map #channels button[aria-pressed=true]{color:#041824;background:#67e7ff;border-color:#e3ffff}
#map #channels button[data-found=true]{box-shadow:0 .28vmin 0 #56f1ad}
#radar{width:var(--size);height:var(--size);margin:.65vmin auto}
.orders,#intel,.camHelp,.camInfo{font-size:1.61vmin;line-height:1.6;color:#ccdef1}
.orders{text-align:center}
#map #surveillance{width:calc(min(70vh,44vw) + 3.4vmin);border-top-color:#fa576e}
#live{font:900 1.75vmin system-ui;color:#ff627c;letter-spacing:.12em}
#lens{aspect-ratio:16/9;position:relative;overflow:hidden;cursor:grab;touch-action:none;background:#020816;border:1px solid #577d96;margin:1.45vmin 0 1vmin}
#lens:active{cursor:grabbing}
#lens #arena{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#lens:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,#07142614 0 1px,transparent 1px 4px);box-shadow:inset 0 0 5vmin #02041688;pointer-events:none}
#lens span{position:absolute;z-index:1;padding:.45vmin .8vmin;background:#040f23c9;font:800 1.65vmin/1.25 system-ui;color:white;pointer-events:none}
#camNumber{top:1.3vmin;left:1.3vmin}#camRange{bottom:1.3vmin;right:1.3vmin}
#lens i{position:absolute;inset:46% 47.75%;z-index:1;border:.25vmin solid #ffffffad;border-radius:50%;pointer-events:none}
#camHealth{color:#73efbd}#camState{color:#8eddff}
#map #camReset{font-size:1.58vmin;height:3.5vmin}#map #camReset:disabled{opacity:.46}
.camHelp{margin:.9vmin 0 1.45vmin;color:#b6cadf}
#intel{padding:1vmin 1.3vmin;border-left:.36vmin solid #7893b3;background:#071326;color:#c6d8ee}
#intel.found{border-color:#56edbd;color:#8dffdc}
@media(max-aspect-ratio:11/10){
 #map{--size:min(39vh,79vw);flex-direction:column;gap:1vh;top:55%}
 #map section,#map #surveillance{width:min(94vw,60vh);padding:1vmin 1.5vmin}
 #map #surveillance{display:grid;grid-template-columns:54% 44%;gap:.45vh 2%}
 #surveillance header,#channels,#intel{grid-column:1/-1}
 #lens{grid-column:1;grid-row:3/5;margin:0}
 .camInfo,.camHelp{flex-direction:column;justify-content:center;margin:0}
 #map #kidList,#channels{margin:.25vh auto}
}

#hud.opening>:not(#intro){display:none!important}
#intro{display:none;position:absolute;inset:0;overflow:hidden;--accent:#66dfff;background:linear-gradient(0deg,#020610ad,transparent 36%),linear-gradient(90deg,#06091d66,transparent 50%)}
.opening #intro{display:block}
#intro:before,#intro:after{content:'';position:absolute;left:0;right:0;height:7.3%;background:#040711}
#intro:after{bottom:0}#intro:before{top:0}
#introTop{position:absolute;top:3.65%;left:4.2%;transform:translateY(-50%);width:min(27vmin,35vw)}
#introClock{position:absolute;top:2%;right:4.2%;font:800 1.85vmin system-ui;letter-spacing:.14em;color:#deebff}
#introLabel{position:absolute;bottom:15vh;left:6vw;padding:0 0 0 2.6vmin;border-left:.69vmin solid var(--accent);text-align:left;transform:skew(-7deg)}
#introSide{font:900 2.25vmin system-ui;letter-spacing:.08em;color:var(--accent)}
#introName{font:italic 9vmin/1.16 Black;text-shadow:.42vmin .42vmin #0d1020}
#introPlace{font-weight:800;color:#edecff;font-size:2.03vmin;letter-spacing:.12em;margin-top:.5vmin}
#introLine{position:absolute;z-index:1;bottom:7.03%;left:0;height:.38vmin;background:var(--accent);box-shadow:0 0 1.5vmin var(--accent)}
#food{position:absolute;top:58%;left:50%;transform:translateX(-50%) skew(-6deg);width:22vmin;border:1px solid #fd7d6d66;background:#130e22ed;padding:.85vmin 1.2vmin;color:#fff;box-shadow:0 .35vmin 1.7vmin #05041455;font-size:1.69vmin}
#food div{display:flex;justify-content:space-between;align-items:center;gap:.6vmin;white-space:nowrap}#food strong{color:#ffab8a}
#food i{height:.7vmin;display:block;background:#553549;margin-top:.65vmin}#food b{height:100%;display:block;background:linear-gradient(90deg,#f32f51,#ff9460)}
#hud.mapping #food{display:none}

/* Shared chrome for the arena, live cameras and training. */
#hud{--hudPlate:#090e19e8;--hudStroke:#ffffff21;text-shadow:0 1px 3px #0009}
#health,#enemy,#timer,#progress,.skill,#prompt,#timing,#training,#food,#map section{border-radius:.85vmin;clip-path:none;background:var(--hudPlate);box-shadow:inset 0 0 0 1px var(--hudStroke),0 .4vmin 1.5vmin #0002}
#health,#enemy{overflow:hidden;height:8.35vmin;padding-block:1vmin}
#health .portrait,#enemy .portrait{clip-path:none;width:9vmin}
#health .portrait,#enemy .portrait{background-color:#eee9dc}
.hpTitle{font:normal 2.26vmin Black;align-items:center;line-height:1.35}
.hpTitle b{font:800 2.05vmin 'Segoe UI',sans-serif;letter-spacing:0}
.hpTitle b small{font-size:82%;font-weight:650}
.hpTitle span small{font:800 1.42vmin 'Segoe UI',sans-serif;letter-spacing:.04em;vertical-align:.12em}
#health .bar,#enemy .bar{height:1.48vmin;transform:none;border-radius:.28vmin;box-shadow:none}
#health .bar i{background:var(--own)}#enemy .bar i{background:var(--foe)}
#health .bar:after,#enemy .bar:after{box-shadow:none;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),#04091b6b calc(10% - 1px) 10%)}
#timer{top:3.1%;min-width:16vmin;border:0;padding:.65vmin 2vmin;height:8.35vmin;display:grid;place-items:center}
#time{font:normal 4.1vmin/1 Impact,Black;letter-spacing:.045em;font-variant-numeric:tabular-nums}
#area{font-size:1.55vmin;color:var(--yellow);letter-spacing:.025em}
#progress{padding:1.4vmin 1.65vmin;border:none;width:24.7vmin;font-size:1.55vmin}
#progress:before{font:normal 1.94vmin Black;letter-spacing:.01em;margin-bottom:.9vmin}
.prow{margin:.63vmin 0;font-size:1.57vmin;color:#f2f5fa}
.h .prow{display:grid;grid-template-columns:1fr 42% 20%}
.h .prow span:last-child{text-align:right;color:#c5cfde;font-variant-numeric:tabular-nums}
.pips{transform:none;gap:.4vmin}.pips i{height:.78vmin;border-radius:.2vmin;flex:1}
#progress small{font-size:1.41vmin;line-height:1.58;color:#d2dbe7}
#skills{gap:.84vmin}
.skill{min-width:9.7vmin;line-height:1.38;gap:.16vmin;padding:1vmin .58vmin .85vmin;border:none}
.skill svg{width:3.15vmin;height:3.15vmin;margin-bottom:.24vmin}
.skill b{font-size:1.55vmin;color:#ffe273;font-weight:800}
.skill span{font-size:1.52vmin;font-weight:700;color:#e5ecf8}
.skill.muted{opacity:.83}.skill.muted span,.skill.muted b,.skill.muted svg{color:#9aa9bd}
.skill.cool{background:linear-gradient(to top,#20374bf2 0 var(--cool),#080d1bed var(--cool) 100%)}
#prompt,#training{border:none;font-weight:700;letter-spacing:-.02em;padding:1.12vmin 1.8vmin;font-size:1.82vmin;color:#eef2fc}
#training{top:13.4%;bottom:auto;color:#fce384;font-size:1.65vmin}
#hud:has(#warn:not(:empty),#notice:not(:empty),#casting.danger) #training{display:none}
#corner{font-size:1.5vmin;color:#d3ddea;line-height:2.29}
#corner kbd,#prompt kbd{background:#141b29eb;border-radius:.36em;border:1px solid #b8c8de55}
#prompt kbd{color:var(--yellow)}
#enemyTag,#condition b,#casting div,#lens,#intel{border-radius:.56vmin}
#hud.lifting #timing{background:#0a101ded;border:1px solid #ffffff24;padding:1.6vmin 2.4vmin}
#hud.lifting #rail{transform:none;border-radius:.32vmin}
#hud.lifting #exercise{font-style:normal}
#map section{background:#101928;border-color:#ffffff1a}
#map #board{border-top-color:#63d6ff}
#map #surveillance{border-top-color:#ff6576}
#map #channels button,#map #kidList button{border-radius:.62vmin}
#progress .brood small{display:block}
#progress .brood.compact{display:grid;grid-template-columns:1fr 1fr;column-gap:1vmin;margin-top:.6vmin}
#progress .brood.compact small{display:flex;align-items:center;gap:.42vmin;white-space:nowrap;font:600 1.32vmin/1.78 system-ui;font-variant-numeric:tabular-nums;color:#c1cada}
#progress .brood b{min-width:1.85vmin;color:#fff;text-align:center}
#progress .brood i{width:2.45vmin;height:.46vmin;background:linear-gradient(to right,#66e4b6 var(--hp),#38425a var(--hp));border-radius:1vmin}
#progress .brood .picked b{color:#ffdb47}
#map #kidList,#map #channels{flex-wrap:wrap;height:auto;min-height:3.9vmin}
#map #kidList:has(button:nth-child(10)),#map #channels:has(button:nth-child(9)){width:100%;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:.48vmin}
#map #kidList:has(button:nth-child(10)){grid-template-columns:1.3fr repeat(8,minmax(0,1fr))}
#map #kidList:has(button:nth-child(10)) button:first-child{grid-row:1/3;height:100%}
#map #kidList button,#map #channels button{min-width:3.9vmin;padding-inline:.58vmin}
#map #kidList:has(button:nth-child(10)) button,#map #channels:has(button:nth-child(9)) button{height:3.52vmin;min-width:0;padding-inline:0}
@media(max-aspect-ratio:11/10){
 #map:has(#kidList button:nth-child(10)){--size:min(34vh,76vw);gap:.65vh;top:54%}
 #map #kidList:has(button:nth-child(10)) button,#map #channels:has(button:nth-child(9)) button{height:3.07vmin}
}
#end .panel{border-top-color:#333b4b}
#end h2{transform:none;text-shadow:none;letter-spacing:-.04em}
#pause .flex,#end .flex{gap:.9em}
#pause .flex button,#end .flex button{padding-inline:1.3em;flex:1;white-space:nowrap}
@media(max-aspect-ratio:5/4){
 #progress{width:22vmin}#progress .prow{font-size:1.46vmin}
 .skill{min-width:8.35vmin}
 #health,#enemy{width:37%;padding-inline:1.5vmin}
}
@media(max-height:520px) and (orientation:landscape){
 #timer{min-width:18vmin}#progress{width:26.5vmin}
 #progress .prow,#corner,.skill span,.skill b{font-size:1.92vmin}.skill{min-width:11.5vmin}
 #training{font-size:2vmin}#prompt{bottom:18.8%}
}
.commonKeys{display:flex;flex-wrap:wrap;gap:.6em 1.8em;padding:1.1em 0 1.5em;color:#ccd4e4}
.binding{display:flex;align-items:center;gap:.85em;font-size:.97em;word-break:keep-all}
.binding kbd{font-size:.92em;margin:0;color:#f0f4ff;background:#20283a;border-color:#364259;white-space:nowrap}
.guide section{--team:#8ae2b5;background:#0b101b}
.guide section+section{--team:#ffb357}
.guide h3{color:var(--team)}
.guide .binding{padding:.54em 0;border-bottom:1px solid #ffffff0d;display:grid;grid-template-columns:7em 1fr}
.guide .binding kbd{justify-self:start}
.guide details{margin-top:.84em;line-height:1.66}
.guide summary{color:var(--team);cursor:pointer;outline-offset:4px}
.guide details p{margin-top:.85em}
@media(max-width:680px){.commonKeys{gap:.65em 1em}.guide section{padding:1em}}
#bulkStage{position:absolute;left:2.4%;top:12.3%;width:min(33vmin,33vw);padding:.9vmin 1.4vmin;border-radius:.7vmin;color:#edf6ff;background:#080f1fe8;box-shadow:inset 0 0 0 1px #aecbff38;font:700 1.4vmin/1.6 system-ui}
#bulkStage div{display:flex;justify-content:space-between;align-items:baseline}#bulkStage strong{color:#ffdc53;font-size:1.8vmin}#bulkStage i{height:.45vmin;display:block;margin:.45vmin 0;background:linear-gradient(90deg,#ffda47 var(--fill),#ffffff26 var(--fill));border-radius:.5vmin}#bulkStage small{font-size:1.32vmin;color:#a9dfff}
#hud.mapping #bulkStage{display:none}#hud.lifting #bulkStage{top:13%}
#endurance{position:absolute;left:2.4%;top:12.3%;box-sizing:border-box;width:min(33vmin,33vw);padding:1vmin 1.4vmin;background:#080f1fe8;border:1px solid #aecbff38;border-radius:.7vmin;color:#e4f1ff;font:700 1.53vmin/1.3 system-ui;font-variant-numeric:tabular-nums;--wing:#f997a7}
#endurance.human{top:21.6%;--wing:#68deff}
#endurance.rest{--wing:#66edb4}#endurance.low{--wing:#ffbe40}
#endurance div{display:flex;justify-content:space-between}#wingLabel{color:var(--wing)}
#endurance i{display:block;margin-top:.65vmin;height:.62vmin;background:#ffffff25;border-radius:1vmin;overflow:hidden}
#wingFill{display:block;background:var(--wing);height:100%;transform-origin:left;transition:transform 85ms linear}
#hud.mapping #endurance{z-index:12;top:13.4%;left:2.4%}
#timing.holding #rail{box-shadow:0 0 0 1px #6ccaff8a,0 0 1.4vmin #4aabff4d}
#timing.holding .keycap{background:#65cffa;color:#041526;transform:translateY(.12em)}
#timing.releaseReady .keycap{background:#ffd850;color:#251900;box-shadow:0 0 1vmin #ffc72066}
#timing.releaseReady #rail{box-shadow:0 0 0 1px #60efb3,0 0 1.6vmin #60efb34d}
@media(max-aspect-ratio:3/2){#hud.h #skills{gap:.42vmin}#hud.h .skill{min-width:8.6vmin;padding-inline:.25vmin}}
#judgement{position:absolute;bottom:22.8%;left:50%;transform:translateX(-50%);z-index:8;text-align:center;pointer-events:none;white-space:nowrap;--grade:#ffdb4f}
#judgement[data-grade=GOOD]{--grade:#55f1b1}
#judgement[data-grade=MISS]{--grade:#ff667f}
#grade{display:block;font:italic 5.6vmin/1.05 Black,Impact,sans-serif;color:var(--grade);paint-order:stroke fill;-webkit-text-stroke:.85vmin #09101e;text-shadow:0 .52vmin #09101e,0 0 2vmin #000a;letter-spacing:.05em}
#gradeDetail{display:inline-block;color:white;background:#080e1de8;border-bottom:.25vmin solid var(--grade);border-radius:.38vmin;margin-top:.9vmin;padding:.42vmin 1.4vmin;font:800 1.6vmin/1.25 system-ui}
#hud:not(.lifting) #judgement{bottom:32%}
#hud.steady #judgement{transition:none}
#film{position:fixed;inset:0;z-index:10;background:radial-gradient(ellipse at center,transparent 48%,#00061080 100%);overflow:hidden}
#filmOverlay{width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
#filmControls{display:flex;align-items:center;gap:1.6em;color:#fff;position:absolute;bottom:0;left:3%;right:3%;height:7.4%;font-size:clamp(11px,1.57vmin,20px);font-weight:800;font-variant-numeric:tabular-nums}
#filmControls button{padding:.55em .2em;white-space:nowrap}
#filmControls button:hover{color:var(--yellow)}
#filmControls #filmBar{flex:1;height:3px;background:#34353a}
#filmProgress{display:block;transform-origin:left;height:100%;background:var(--yellow)}
#filmControls #filmTime{color:#a9acb9;white-space:nowrap}
#filmControls #filmExit{color:#ffdd58}
@media(max-width:560px){#filmControls{gap:.8em}#filmTime{display:none}}
/* Locker and augmentation draft */
.panel:has(#studio){width:min(86vw,820px)}
#studio{display:grid;grid-template-columns:1.2fr 1fr;align-items:center;gap:3vmin}
#studio canvas{width:100%;max-height:47vh;object-fit:contain;touch-action:none;cursor:grab;background:radial-gradient(#f3f1e4,#b5c2bd);border-radius:1em}
#studio canvas:active{cursor:grabbing}
.styleTabs button{border-radius:.5em;padding:.65em 1em;background:#323a46;flex:1}
.styleTabs [aria-pressed=true]{background:#f6eece;color:#171a16}
.swatches{margin:1.5em 0}
.swatches div{display:flex;justify-content:space-between;margin-top:.8em;gap:.6em}
.swatches button{background:var(--color);border-radius:50%;width:clamp(23px,4.1vmin,42px);aspect-ratio:1;box-shadow:inset 0 0 0 1px #ffffff44}
.swatches button[aria-label=NOGEAR]{background:linear-gradient(135deg,var(--color) 55%,#e3322d 56% 64%,var(--color) 65%)}
.swatches button[aria-pressed=true]{outline:2px solid var(--yellow);outline-offset:3px}
#shop{position:fixed;inset:0;background:radial-gradient(ellipse,#5a0d1cce,#100308e8 77%);backdrop-filter:blur(7px);display:grid;align-content:center;justify-items:center;gap:2.5vmin;z-index:15}
#shop h2{font:normal 5vmin Black;color:#fff0ef;text-shadow:0 0 3vmin #ff233f}
#shop>span{color:#ffadb0;font-size:2vmin}
#cards{display:grid;grid-template-columns:repeat(3,1fr);gap:1.8vmin;width:min(112vmin,94vw)}
#cards button{--accent:#ff7981;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:3vmin 2.3vmin;gap:1.8vmin;min-height:42vmin;border-radius:1.5vmin;border:1px solid #ff647680;background:radial-gradient(ellipse at 50% 0%,#73172a,#1c0a11 80%);animation:openUp .25s ease-out backwards}
#cards button:nth-child(2){animation-delay:.05s}
#cards button:nth-child(3){animation-delay:.1s}
#cards button:hover,#cards button:focus-visible{--accent:#ffadb0;border-color:var(--accent);box-shadow:0 0 3vmin #ff234975,inset 0 0 4vmin #ff13382e;outline:none}
#cards b{font:normal 2.85vmin Black}
#cards small{color:var(--accent);font-weight:800;font-size:1.72vmin}
#cards p{font:600 1.8vmin/1.6 system-ui;color:#efdadc;word-break:keep-all;min-height:5em}
#cards svg{height:10vmin;width:85%;stroke:var(--accent);fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:3}
#cards p span{display:block;color:var(--accent);margin-top:.65em;font-size:.92em}
#cards kbd{font-size:2vmin;background:#8b142b;border-color:#ff7981}
#cycleGun{position:absolute;left:50%;top:calc(50% + 3.1vmin);transform:translateX(-50%);width:5.5vmin;height:.42vmin;border-radius:.2vmin;background:#1e1b16aa;box-shadow:0 0 0 1px #0004}
#cycleGun i{display:block;width:100%;height:100%;transform-origin:left;background:#ffca60}
#scope{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:78vmin;height:78vmin;border:1.4vmin solid #141519;border-radius:50%;box-shadow:0 0 0 120vmax #06080aea,inset 0 0 4vmin #000b;background:linear-gradient(#141519,#141519) center/1px 100% no-repeat,linear-gradient(#141519,#141519) center/100% 1px no-repeat}
#hud.aiming #cross{width:1vmin;height:1vmin;border:0;background:#ee4c28;transform:translate(-50%,-50%);box-shadow:0 0 .3vmin black}
#hud.aiming #cross:before{display:none}
#hud.aiming #prompt,#hud.aiming #enemyTag{display:none}
#accessories{display:grid;grid-template-columns:1fr 1fr;margin-bottom:.8em}
#accessories button{padding:.55em .2em;white-space:nowrap;font-size:.92em}
#hud{--ice:#8ae2b5;--fire:#ffb357}
#progress .activeSlot{color:#ffdf66}
#progress .soulRow{display:flex;align-items:center;justify-content:space-between;margin:.5vmin 0 .85vmin;gap:.45vmin;padding:.55vmin .65vmin;background:#321923;border-radius:.5vmin;color:#ffd0cf}
#progress .soulRow span{white-space:nowrap}
#progress .soulRow b{font:italic 2.2vmin Impact,Black,sans-serif}
#progress .soulRow strong{font:700 1.38vmin system-ui;white-space:nowrap}
#progress .soulRow.charged,#condition b.spirit{color:#ffb7b3;background:#55101dea;border-color:#ff3247}
#progress .soulRow.charged b{color:white;text-shadow:0 0 1vmin #ff243d}
#hud:not(.mapping){background:linear-gradient(#211b171f,transparent 17%,transparent 76%,#100d0b55)}
#corner{background:#10141aad;padding:.65em .92em;border-radius:.6em}
@media(max-width:580px){#studio{grid-template-columns:1fr}#studio canvas{max-height:31vh}.swatches{margin:.9em 0}#cards{grid-template-columns:1fr;width:90vw}#cards button{min-height:15vh;display:grid;grid-template-columns:1fr 3fr auto}#cards svg{grid-row:1/4}#cards p{min-height:0;font-size:3vw}#cards small,#cards b,#cards p{grid-column:2}#cards kbd{grid-column:3;grid-row:1/4}}
.orders em{color:#ffb264;font-style:normal}
#armory{border-top:1px solid #ffffff28;margin-top:1.2vmin;padding-top:1vmin;grid-column:1/-1}
#gunOrders{margin-top:.9vmin;display:flex;align-items:center;gap:.7vmin;min-height:4.7vmin;color:#bccde2;font-size:1.55vmin}
#map #gunOrders button{flex:1;min-width:0;height:5.7vmin;font-size:1.62vmin;border-radius:.65vmin}
#map #gunOrders small{display:block;color:#8ff0d9;font:600 1.4vmin/1.5 system-ui}
#map #gunOrders button.lent{background:#41331f;border-color:#d6ac64}
#map #gunOrders .lent small{color:#ffe39c}
#map #armory button:disabled{opacity:.5;cursor:default}
#map #follow{color:#91edff;font-size:1.57vmin;height:3.4vmin;border-radius:.5vmin}
#ammo{position:absolute;top:calc(50% + 4.4vmin);left:50%;transform:translateX(-50%);padding:.38em .83em;background:#101928cc;color:#ffedcb;border-radius:1em;font:700 1.55vmin/1.2 system-ui;font-variant-numeric:tabular-nums}
#ammo.empty{color:#ffb062;background:#381d18ee}
@media(max-aspect-ratio:11/10){
 #map{--size:min(34vh,76vw);top:53%}
 #armory{margin-top:.3vh;padding-top:.3vh}
 #gunOrders{margin-top:.4vh}
}
/* The two target bands and their perfect centres use the simulation's timing ratios. */
#hud.lifting #rail{margin:2.9vmin 0 .4vmin;height:1.7vmin;background:linear-gradient(90deg,#364459 var(--start),#6487ac var(--start) var(--end),#364459 var(--end))}
#rail:after{display:none}
#zone,#releaseZone{position:absolute;top:0;left:var(--start);width:var(--window);height:100%;background:#2fc99b;border-radius:.26vmin;transform:translateX(-50%)}
#releaseZone{left:var(--end);background:#51b1fe}
#zone:after,#releaseZone:after{content:'';position:absolute;top:0;left:33.75%;width:32.5%;height:100%;background:#ffe36e;box-shadow:0 0 .7vmin #ffe26b66}
#zone:before,#releaseZone:before{content:'▼  1박 누르기';position:absolute;left:50%;bottom:calc(100% + .45vmin);transform:translateX(-50%);font:1.53vmin Black;color:#5ce7be;white-space:nowrap}
#releaseZone:before{content:'▼  3박 떼기';color:#81ccff}
#hud.lifting #needle{height:152%;top:-26%;width:.42vmin;border-radius:1vmin;transform:translateX(-50%)}
#hud.lifting .keycap{font-size:1.88vmin;letter-spacing:.04em;height:3.5vmin;width:auto}
#hud.lifting #combo{font:700 1.54vmin sans-serif;color:#cedbea}
#hud.lifting #judgement{bottom:25%}
.hpTitle em{font:900 1.88vmin Arial;margin-left:.85vmin}
#health .bar.phases:after,#enemy .bar.phases:after{background:repeating-linear-gradient(90deg,transparent 0 calc(20% - 2px),#07121f66 calc(20% - 2px) 20%)}
.phases i{transition:none!important;box-shadow:inset -2px 0 #fff9}
#pulse{position:absolute;bottom:24%;left:50%;transform:translateX(-50%);width:min(45vw,43vmin);padding:1.35vmin 2vmin;background:#181727ed;border:1px solid #ffffff40;border-radius:1.1vmin;font:1.9vmin Black;text-align:center}
#pulse svg{height:1.95vmin;vertical-align:-.23vmin;fill:#ff7184;margin-right:.6vmin}
#pulse.onBeat svg{transform:scale(1.3);fill:#ffe584}
#pulse.onBeat{border-color:#ffdb60;box-shadow:0 0 2.2vmin #f8545e77}
#pulseTempo{color:#ffdc84;font:800 1.6vmin Arial;font-variant-numeric:tabular-nums}
#beatRail{height:1.14vmin;position:relative;margin:1.18vmin 0 .3vmin;border-radius:.52vmin;background:linear-gradient(90deg,#5a515f 30%,#fa778c 30% 42.5%,#ffe27b 42.5% 57.5%,#fa778c 57.5% 70%,#5a515f 70%)}
#beatDot{position:absolute;height:2.12vmin;width:.48vmin;top:50%;transform:translate(-50%,-50%);background:white;box-shadow:0 0 .7vmin white;border-radius:.4vmin}
#hud.m #judgement{bottom:61%}
#hud.cutscene>*:not(#count):not(#impact){visibility:hidden!important}
#hud.cutscene:after{content:'';position:absolute;inset:0;border-block:6vh solid #090d15;pointer-events:none}
#corner:empty{display:none}
#hud.cutscene #count{top:72%}
#hud.cutscene #count b{font-size:8vmin}
.armorHP,#hud .hpTitle .armorHP{color:#8cebf9}
#map .armored,.brood .armored{box-shadow:inset 0 -.32vmin #69edfa}
#map #gunOrders .armorBtn{background:#123348;color:#a5f8ff;border-color:#4fb4cd}
#map #gunOrders .armorBtn small{color:#c0f8ff}
#map #gunOrders button{white-space:nowrap;padding-inline:.28vmin}
#map #kidList:has(button:nth-child(10)){grid-template-columns:1.25fr 1.25fr repeat(8,minmax(0,1fr))}
#map #kidList:has(button:nth-child(10)) button:nth-child(2),#map #channels:has(button:nth-child(9)) button:first-child{grid-row:1/3;height:100%}
#map #channels:has(button:nth-child(9)){grid-template-columns:1.25fr repeat(8,minmax(0,1fr))}
#hud.mapping #judgement{display:none}
#orders{color:#c4e6ff}

.titleMenu button:disabled{color:#b6b2b1;cursor:default;pointer-events:none}
.titleMenu small{font:800 .42em/1.15 system-ui,sans-serif;border:1px solid #ffffff60;padding:.38em .65em;border-radius:.32em;letter-spacing:.02em;margin-left:.98em;color:#f5e7d9;background:#120e0dd9}
#modeMenu{grid-template-rows:repeat(3,9.6vh) 10.8vh}
#backModes{font-size:min(2vw,3.7vh);color:#ded5ce}
#backModes.current{color:#fff}
@media(max-aspect-ratio:1/1){
 #modeMenu{grid-template-rows:repeat(4,7.5vh)}
 #backModes{font-size:min(5.7vw,3.1vh)}
}
#wait{background:#05060bbd}
#wait:before{background:transparent}
#wait .panel,.panel:has(.roomPanel){background:linear-gradient(145deg,#22222b,#101016 74%);border-color:#ffffff26;width:min(490px,92vw)}
#wait .primary,.roomPanel .primary{background:#e3302d;color:white}
.roomPanel .row{padding:0 0 1em;border:0}
.roomPanel #createRoom{width:100%}
.roomPanel label{display:flex;align-items:center;gap:.85em;color:#cbc6c3;margin:1.65em 0 .9em}
.roomPanel #hostTools[hidden]+label{margin-top:0}
.roomPanel label:after{content:"";height:1px;background:#ffffff24;flex:1}
.joinRoom{display:flex;gap:.6em}
#room{min-width:0;flex:1;background:#09090f;border:1px solid #ffffff40;padding:.6em .9em;border-radius:.5em;color:white;letter-spacing:.12em;cursor:text}
#room::placeholder{letter-spacing:0}
#room:focus{outline:2px solid #ff5951}
#error{color:#ff9389;margin-top:.75em}
#error:empty{display:none}
#roomCode{display:block;font:900 clamp(23px,4.8vmin,42px)/1.3 ui-monospace,monospace;letter-spacing:.13em;background:#08090fa6;border:1px solid #ffffff1f;border-radius:.23em;padding:.44em 0 .44em .13em;margin:.4em 0;user-select:all;color:white}
#wait .overline{color:#ff665b;letter-spacing:.16em;font-weight:900}
</style></head><body>
<canvas id="arena"></canvas>
<section id="film" hidden aria-label="BULKER SUCKER 트레일러">
 <canvas id="filmOverlay"></canvas>
 <div id="filmControls"><button id="filmPause">Ⅱ　일시정지</button><button id="filmReplay">↺　처음부터</button><div id="filmBar"><i id="filmProgress"></i></div><span id="filmTime"></span><button id="filmExit">로비로　ESC</button></div>
</section>
<main id="home">
<img id="titleArt" class="titleArt" src="data:image/jpeg;base64,~TITLE_ART~" alt="" fetchpriority="high">
<img class="titleArt" src="data:image/png;base64,~TITLE_BROW~" alt="">
<section id="titleScreen" aria-label="메인 화면">
 <h1><img id="brandStack" alt="BULKER SUCKER" src="data:image/png;base64,~BRAND_STACK~"></h1>
 <nav id="mainMenu" class="titleMenu" aria-label="메인 메뉴">
  <button id="startMatch" class="current"><span>게임 시작</span></button>
  <button id="practice" title="훈련장 (T)"><span>훈련장</span></button>
  <button id="dress"><span>캐릭터 꾸미기</span></button>
  <button id="options"><span>설정</span></button>
 </nav>
 <nav id="modeMenu" class="titleMenu" aria-label="게임 시작" hidden>
  <button id="quick" disabled><span>빠른 대전</span><small>준비 중</small></button>
  <button id="friends" title="친구 대전 (P)"><span>친구 대전</span></button>
  <button id="aiMatch"><span>AI 대전</span></button>
  <button id="backModes" title="메인 화면 (Esc)"><span>돌아가기</span></button>
 </nav>
 <footer class="titleTools">
  <button id="trailer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z" fill="currentColor"/></svg>트레일러 보기</button>
  <button id="help" title="조작법 (H)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="5" width="22" height="14" rx="3"/><path d="M5 9h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1M5 12h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1M8 15h8"/></svg>조작법</button>
  <button id="sound" aria-label="소리"></button>
  <button id="full" title="전체 화면" aria-label="전체 화면"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/></svg></button>
 </footer>
</section>
<section id="selectScreen" hidden aria-label="캐릭터 선택">
<header class="mast">
 <button id="backTitle" title="이전 화면 (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg>돌아가기</button>
 <h2 id="modeLabel">AI 대전</h2>
 <div class="choiceBrand"><img id="brandWide" alt="BULKER SUCKER" src="data:image/png;base64,~BRAND_WIDE~"></div>
</header>
<section id="duel" aria-label="진영 선택">
 <button id="man" class="side chosen" aria-pressed="true" aria-label="헬창 선택">
  <span class="word" aria-hidden="true">BULKER</span>
  <canvas id="manLook" width="710" height="800" aria-hidden="true"></canvas>
  <span class="bio"><strong>헬창</strong><span class="trait">운동으로 몸을 키우고 장풍을 날리세요.</span></span>
  <span class="picked"><svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>선택</span>
 </button>
 <button id="mos" class="side " aria-pressed="false" aria-label="모기 선택">
  <span class="word" aria-hidden="true">SUCKER</span>
  <canvas id="mosLook" width="1200" height="800" aria-hidden="true"></canvas>
  <span class="bio"><strong>모기</strong><span class="trait">영혼으로 무기를 얻고 군단을 지휘하세요.</span></span>
  <span class="picked"><svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>선택</span>
 </button>
 <span class="vs">VS</span>
</section>
<section class="setup">
 <button id="match" class="matchBtn" aria-controls="matchMenu" aria-expanded="false"><span><small>AI 난이도</small><b id="matchLabel"></b></span><svg viewBox="0 0 24 24"><path d="m5 15 7-7 7 7"/></svg></button>
 <button id="play"><span id="playLabel">대전 시작</span><svg viewBox="0 0 24 24"><path d="M3 12h18m-8-8 8 8-8 8"/></svg></button>
 <button id="custom" class="kitBtn"><svg viewBox="0 0 24 24"><path d="M8 3a4 4 0 0 0 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z"/></svg>캐릭터 꾸미기</button>
 <div class="lobbyMenu" id="matchMenu" hidden>
  AI 난이도<div class="segments" id="difficulty"><button data-level="0">쉬움</button><button data-level="1">보통</button><button data-level="2">어려움</button></div>
 </div>
</section>
</section>
</main>
<div id="hud" hidden><div id="flash"></div><div id="impact"></div><div id="health" class="glass"></div><div id="enemy" class="glass"></div><div id="timer" class="glass"><div id="time"></div><div id="area"></div></div><div id="bulkStage"></div><div id="endurance" hidden><div><span id="wingLabel"></span><b id="wingTime"></b></div><i><b id="wingFill"></b></i></div><div id="progress" class="glass"></div><div id="skills"></div><div id="prompt" class="glass"></div><div id="notice"></div><div id="warn"></div><div id="condition"></div><div id="training"></div><div id="enemyTag"></div><div id="scope" hidden></div><div id="cross"></div><div id="ammo" hidden></div><div id="cycleGun" hidden><i></i></div><div id="threat" hidden></div><div id="casting" hidden></div><div id="judgement" role="status" aria-live="polite" hidden><strong id="grade"></strong><span id="gradeDetail"></span></div><div id="timing" class="glass" hidden><div id="exercise"></div><div id="rail"><i id="zone"></i><i id="releaseZone"></i><i id="needle"></i></div><div id="cue"></div><div id="combo"></div></div><div id="corner"></div><div id="count"></div>
<div id="pulse" hidden><div><svg viewBox="0 0 24 22"><path d="M12 21 2 11C-4 4 6-4 12 3 18-4 28 4 22 11Z"/></svg><kbd>SPACE</kbd> 1박 · 3박에 누르기　<span id="pulseTempo"></span></div><div id="beatRail"><i id="beatDot"></i></div></div>
<div id="food" hidden><div><strong id="foodName">행인</strong><span id="foodValue"></span></div><i><b id="foodFill"></b></i></div>
<div id="intro"><span id="introTop" class="miniBrand" role="img" aria-label="BULKER SUCKER"></span><span id="introClock"></span><div id="introLabel"><div id="introSide"></div><div id="introName"></div><div id="introPlace"></div></div><i id="introLine"></i></div>
<div id="map" hidden>
<section id="board">
 <header><strong>전술 지도</strong><span id="selected"></span></header>
 <div id="kidList"></div>
 <canvas id="radar" width="640" height="640"></canvas>
 <div class="orders"><b id="orders"></b><br>Shift 추가 선택　·　Esc 선택 해제　·　Q 닫기</div>
</section>
<section id="surveillance" hidden>
 <header><strong>모기 CCTV</strong><span id="live">● LIVE</span></header>
 <div id="channels"></div>
 <div id="lens"><span id="camNumber"></span><span id="camRange"></span><i></i></div>
 <div class="camInfo"><b id="camState"></b><span id="camHealth"></span></div>
 <div class="camHelp"><span id="camHint">화면을 드래그해 둘러보세요</span><button id="camReset">시선 복귀</button></div>
 <div id="intel"></div>
 <div id="armory">
  <header><b id="armTitle">장비 관리</b><button id="follow">본체 따라가기</button></header>
  <div id="gunOrders"></div>
 </div>
</section>
</div></div>
<div id="shop" role="dialog" aria-modal="true" aria-labelledby="shopTitle" hidden>
 <h2 id="shopTitle">증강 선택</h2><span id="price"></span><div id="cards"></div>
 <button class="secondary" id="skip">나중에 선택　 Esc</button>
</div>
<div id="pause" hidden><div class="panel centered"><div class="miniBrand" role="img" aria-label="BULKER SUCKER"></div><h2 id="pauseTitle">일시 정지</h2><p id="pauseMsg"></p><div class="flex"><button class="primary" id="resume">계속하기</button><button class="secondary" id="controls">조작법</button><button class="secondary" id="quit">로비로</button></div></div></div>
<div id="end" hidden><div class="panel centered"><div class="overline">MATCH RESULT</div><h2 id="result"></h2><div id="record" class="record"></div><div id="stats"></div><div class="flex"><button class="primary" id="again">재대결</button><button class="secondary" id="lobby">로비로</button></div></div></div>
<div id="wait" hidden><div class="panel centered"><div class="overline">FRIEND MATCH</div><h2 id="waitTitle">친구를 기다리는 중</h2><output id="roomCode" aria-label="방 코드" hidden></output><p id="waitText" aria-live="polite"></p><div class="flex"><button class="primary" id="copyRoom" hidden>초대 링크 복사</button><button class="secondary" id="cancel">로비로</button></div></div></div>
<div id="shade" role="dialog" aria-modal="true" aria-labelledby="dialogTitle" hidden><div class="panel"><button class="close" aria-label="닫기" id="close">×</button><div id="dialog"></div></div></div>
<script>~THREE~</script><script>~SIM~</script><script>~SHAPES~</script><script>~WORDMARKS~</script><script>~SHOPS~</script><script>~WORLD~</script><script>~APP~</script><script>~TRAILER~</script></body></html>
