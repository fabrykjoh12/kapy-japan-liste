export const css = `
@import url("https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800&display=swap");
html,body{background:#FFF1F3 !important;color:#3A2420 !important}
.kb{color-scheme:light;min-height:100dvh;background:#FFF1F3;color:#3A2420;font-family:Nunito,system-ui,sans-serif;font-size:16px;line-height:1.4;padding-bottom:96px;-webkit-tap-highlight-color:transparent}
.kb *{box-sizing:border-box}
.kb h1,.kb h2,.kb h3{font-family:"Baloo 2",Nunito,system-ui,sans-serif;margin:0;line-height:1.15}
.kb button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}
.kb-wrap{max-width:560px;margin:0 auto;padding:0 16px}
.kb-center{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px}
.kb-center h1{font-size:30px}
.kb-muted{color:#7A5A55}
.kb-hero{display:flex;align-items:center;gap:12px;padding:20px 0 8px}
.kb-hero svg{width:92px;height:auto;flex:none}
.kb-hero h1{font-size:28px}
.kb-hero p{margin:2px 0 0;font-weight:700;color:#7A5A55}
.kb-card{background:#fff;border:2.5px solid #FFC2D1;border-radius:24px;padding:14px 16px;box-shadow:0 4px 0 #FFC2D1}
.kb-prog{margin:8px 0 14px}
.kb-prog-top{display:flex;justify-content:space-between;align-items:baseline;font-weight:800}
.kb-prog-top b{font-family:"Baloo 2",sans-serif;font-size:22px}
.kb-bar{height:16px;border-radius:99px;background:#FFE0E8;margin-top:8px;overflow:hidden}
.kb-bar i{display:block;height:100%;border-radius:99px;background:#BE2E62;transition:width .5s ease}
.kb-chips{display:flex;gap:8px;overflow-x:auto;padding:4px 16px 8px;margin:0 -16px;scrollbar-width:none}
.kb-chips::-webkit-scrollbar{display:none}
.kb .kb-chip{flex:none;min-height:44px;padding:8px 14px;border-radius:99px;background:#fff;border:2.5px solid #FFC2D1;font-weight:800;white-space:nowrap}
.kb .kb-chip[aria-pressed="true"]{background:#BE2E62;border-color:#BE2E62;color:#fff}
.kb .kb-chip.sm{min-height:38px;padding:5px 12px;font-size:14px}
.kb-sec{display:flex;justify-content:space-between;align-items:baseline;margin:18px 4px 8px}
.kb-sec h2{font-size:22px}
.kb-sec span{font-weight:800;color:#7A5A55}
.kb-list{display:flex;flex-direction:column;gap:10px}
.kb-item{display:flex;align-items:center;gap:12px;background:#fff;border:2.5px solid #FFC2D1;border-radius:22px;padding:10px 10px 10px 12px}
.kb-item.done{background:#FFF8FA;border-style:dashed}
.kb .kb-main{flex:1;min-width:0;display:flex;align-items:center;gap:12px;text-align:left}
.kb-ico{flex:none;width:46px;height:46px;border-radius:16px;background:#FFE0E8;display:grid;place-items:center;font-size:24px}
.kb-title{display:block;font-weight:800;overflow-wrap:anywhere}
.kb-item.done .kb-title{text-decoration:line-through;text-decoration-color:#FF8FAB;color:#7A5A55}
.kb-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.kb-tag{font-size:12.5px;font-weight:800;border-radius:99px;padding:2px 9px;background:#FFE0E8;color:#3A2420}
.kb-tag.book{background:#FFD166}
.kb-tag.date{background:#BFE8D9}
.kb .kb-paw{flex:none;width:52px;height:52px;border-radius:50%;border:2.5px dashed #FF8FAB;display:grid;place-items:center;color:#FFC2D1}
.kb .kb-paw svg{width:30px;height:30px;fill:currentColor}
.kb .kb-paw.on{border:2.5px solid #BE2E62;background:#BE2E62;color:#fff;animation:kb-stamp .45s cubic-bezier(.2,1.6,.4,1)}
@keyframes kb-stamp{0%{transform:scale(1.7) rotate(-18deg);opacity:.2}100%{transform:scale(1) rotate(-8deg);opacity:1}}
.kb .kb-paw.on{transform:rotate(-8deg)}
.kb-empty{text-align:center;padding:28px 12px;color:#7A5A55;font-weight:700}
.kb-nav{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:2.5px solid #FFC2D1;padding:8px 16px calc(8px + env(safe-area-inset-bottom));z-index:20}
.kb-nav div{max-width:560px;margin:0 auto;display:flex;gap:8px;align-items:center}
.kb .kb-tab{flex:1;min-height:48px;border-radius:18px;font-weight:800;color:#7A5A55}
.kb .kb-tab[aria-pressed="true"]{background:#FFE0E8;color:#3A2420}
.kb .kb-add{flex:none;width:60px;height:60px;border-radius:50%;background:#BE2E62;color:#fff;font-size:34px;font-weight:800;line-height:1;margin-top:-26px;border:4px solid #fff;box-shadow:0 4px 0 #FFC2D1}
.kb-day{margin-top:14px}
.kb-day h3{font-size:18px;margin:0 4px 6px;display:flex;gap:8px;align-items:baseline}
.kb-day h3 small{font-family:Nunito,sans-serif;font-size:13px;font-weight:800;color:#BE2E62}
.kb-day .none{margin:0 4px;color:#7A5A55;font-size:14px}
.kb-back{position:fixed;inset:0;background:rgba(58,36,32,.45);z-index:30;display:flex;align-items:flex-end;justify-content:center}
.kb-sheet{background:#FFF1F3;width:100%;max-width:560px;max-height:92dvh;overflow:auto;border-radius:28px 28px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))}
.kb-sheet h2{font-size:24px;margin-bottom:10px}
.kb-f{display:block;margin-top:12px;font-weight:800}
.kb-f input[type=text],.kb-f input[type=date],.kb-f select,.kb-f textarea{display:block;width:100%;margin-top:4px;font:inherit;font-weight:600;color:#3A2420;background:#fff;border:2.5px solid #FFC2D1;border-radius:16px;padding:11px 12px;min-height:48px}
.kb-f textarea{min-height:84px;resize:vertical}
.kb-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.kb-icons{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:6px}
.kb .kb-icons button{aspect-ratio:1;border-radius:12px;background:#fff;border:2.5px solid transparent;font-size:20px}
.kb .kb-icons button[aria-pressed="true"]{border-color:#BE2E62;background:#FFE0E8}
.kb-check{display:flex;align-items:center;gap:10px;margin-top:14px;font-weight:800;min-height:44px}
.kb-check input{width:24px;height:24px;accent-color:#BE2E62}
.kb-actions{display:flex;gap:10px;margin-top:18px}
.kb .kb-btn{flex:1;min-height:52px;border-radius:18px;font-weight:800;background:#BE2E62;color:#fff;padding:0 16px}
.kb .kb-btn.ghost{background:#fff;color:#3A2420;border:2.5px solid #FFC2D1}
.kb .kb-btn.danger{background:#fff;color:#BE2E62;border:2.5px solid #BE2E62;flex:none}
.kb .kb-btn:disabled{opacity:.5}
.kb-stamped{margin-top:12px;background:#fff;border-radius:16px;padding:10px 12px;font-weight:700}
.kb-toast{position:fixed;left:16px;right:16px;bottom:100px;z-index:40;background:#3A2420;color:#fff;border-radius:16px;padding:12px 14px;font-weight:700;text-align:center;max-width:528px;margin:0 auto}
.kb-who{display:flex;gap:12px}
.kb .kb-who button{min-width:130px;min-height:64px;border-radius:22px;background:#fff;border:2.5px solid #FFC2D1;box-shadow:0 4px 0 #FFC2D1;font-family:"Baloo 2",sans-serif;font-size:22px;font-weight:700}
.kb-ico{overflow:hidden}
.kb-thumb{width:100%;height:100%;object-fit:cover;display:block}
.kb-ph{background:#FFE0E8;display:block}
.kb-pics{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:6px}
.kb .kb-pic{aspect-ratio:1;border-radius:16px;overflow:hidden;background:#fff;border:2.5px solid #FFC2D1;display:grid;place-items:center;position:relative;cursor:pointer}
.kb-pic-img{width:100%;height:100%;object-fit:cover;display:block}
.kb .kb-pic-add{border-style:dashed;font-size:30px;font-weight:800;color:#BE2E62}
.kb-pic-add:focus-within{outline:3px solid #BE2E62;outline-offset:2px}
.kb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.kb-view{position:fixed;inset:0;z-index:50;background:rgba(58,36,32,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px}
.kb-view-img{max-width:100%;max-height:calc(100dvh - 130px);border-radius:18px;object-fit:contain}
span.kb-view-img{width:200px;height:200px}
.kb-view-bar{display:flex;gap:10px;width:100%;max-width:420px}
.kb .kb-dice{width:100%;min-height:54px;border-radius:20px;background:#FFD166;border:2.5px solid #3A2420;box-shadow:0 4px 0 #3A2420;font-family:"Baloo 2",sans-serif;font-size:19px;font-weight:700;margin-bottom:14px}
.kb .kb-dice:active{transform:translateY(3px);box-shadow:0 1px 0 #3A2420}
.kb-pick{text-align:center}
.kb-pick-top{margin:0;font-weight:800}
.kb-pick-ico{font-size:60px;width:112px;height:112px;margin:12px auto;border-radius:36px;background:#fff;border:2.5px solid #FFC2D1;display:grid;place-items:center;animation:kb-stamp .45s cubic-bezier(.2,1.6,.4,1)}
.kb-pick-tags{justify-content:center;margin-top:8px}
.kb .kb-pick-close{margin-top:10px;min-height:44px;padding:0 20px;font-weight:800;color:#7A5A55;text-decoration:underline}
.kb-svg{width:80%;height:80%;display:block}
.kb .kb-icons button{display:grid;place-items:center}
.kb-ci{display:inline-block;width:1.45em;height:1.45em;vertical-align:-.38em;margin-right:5px}
.kb-ci .kb-svg{width:100%;height:100%}
.kb-pick-ico .kb-svg{width:72%;height:72%}
.kb-info{background:#fff;border:2.5px solid #BFE8D9;border-radius:18px;padding:12px 14px}
.kb-info p{margin:0 0 8px;font-weight:600}
.kb-info a{color:#BE2E62;font-weight:800;display:inline-block;padding:4px 0}
.kb-rates{display:flex;flex-direction:column;gap:10px;margin-top:6px}
.kb-rate{background:#fff;border-radius:16px;padding:10px 12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.kb-rate-name{font-weight:800;min-width:62px}
.kb-hearts{display:inline-flex;gap:2px}
.kb .kb-hearts button{width:40px;height:40px;font-size:28px;line-height:1;color:#FFC2D1}
.kb .kb-hearts button[aria-pressed="true"]{color:#BE2E62}
.kb-hearts.ro span{font-size:22px;line-height:1;color:#FFC2D1}
.kb-hearts.ro span.on{color:#BE2E62}
.kb-rate-txt{flex-basis:100%;font-weight:600;color:#7A5A55}
.kb-rate .kb-rate-in{flex-basis:100%;margin-top:0}
.kb-tag.love{background:#FFC2D1}
.kb-pick-info{margin:10px 0 0;font-weight:600;color:#7A5A55}
.kb-hero .kb-lvl{font-size:14px;color:#BE2E62}
.kb-badges{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.kb-badge{background:#fff;border:2.5px dashed #FFC2D1;border-radius:22px;padding:12px 10px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
.kb-badge.got{border-style:solid;border-color:#FFD166;box-shadow:0 4px 0 #FFD166}
.kb-badge b{font-family:"Baloo 2",sans-serif;font-size:17px;margin-top:4px}
.kb-badge span{font-size:13.5px;font-weight:600;color:#7A5A55}
.kb-badge .kb-badge-n{font-weight:800;color:#3A2420}
.kb-badge-ico{width:60px;height:60px;border-radius:20px;background:#FFE0E8;display:grid;place-items:center}
.kb-badge:not(.got) .kb-badge-ico{filter:grayscale(1);opacity:.5}
.kb-wall{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.kb-view-cap{color:#fff;font-weight:800;margin:0;text-align:center}
.kb .kb-tab{font-size:15px}
.kb-confetti{position:fixed;inset:0;pointer-events:none;overflow:hidden}
.kb-confetti i{position:absolute;top:-24px;width:10px;height:16px;border-radius:3px;animation:kb-fall 2.4s linear forwards}
@keyframes kb-fall{to{transform:translateY(110vh) rotate(540deg)}}
.kb-pick .kb-pick-info{text-align:center}
.kb-quote{margin:4px 14px 0;font-size:14px;font-weight:600;color:#7A5A55}
.kb-foot{text-align:center;margin:26px 0 0;color:#7A5A55;font-weight:700}
.kb .kb-link{color:#BE2E62;font-weight:800;text-decoration:underline;min-height:44px;padding:0 6px}
.kb-tag.extra{background:#fff;color:#BE2E62;box-shadow:inset 0 0 0 1.5px #BE2E62}
.kb-subs-h{display:block;margin-bottom:2px}
.kb-subs{margin:0 0 8px;padding-left:20px;font-weight:600}
.kb-subs li{margin:2px 0}
.kb .kb-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12.5px;line-height:1.2;padding:4px 0}
.kb .kb-tab span:first-child{font-size:19px;line-height:1.1}
.kb-quest{background:#fff;border:2.5px solid #FFC2D1;border-radius:24px;padding:14px;margin-bottom:14px;box-shadow:0 4px 0 #FFC2D1}
.kb-quest.done{border-color:#FFD166;box-shadow:0 4px 0 #FFD166}
.kb .kb-quest-head{display:flex;align-items:center;gap:12px;text-align:left;width:100%}
.kb-quest-head .kb-title{font-family:"Baloo 2",sans-serif;font-size:20px;line-height:1.15}
.kb-quest-n{display:block;font-weight:700;font-size:14px}
.kb-quest-info{margin:10px 0 0;font-weight:600;color:#7A5A55;font-size:14.5px}
.kb-qlist{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}
.kb-qlist li{display:flex;align-items:center;gap:12px;background:#FFF1F3;border-radius:18px;padding:8px 12px 8px 8px}
.kb-qlist li.got{background:#EAF7F1}
.kb .kb-qpic{flex:none;width:56px;height:56px;border-radius:14px;overflow:hidden;display:grid;place-items:center;background:#fff;border:2.5px dashed #FF8FAB;font-size:24px;position:relative;cursor:pointer}
.kb-qlist li.got .kb-qpic{border:2.5px solid #7CC6A4}
.kb-qimg{width:100%;height:100%;object-fit:cover;display:block}
.kb-qadd:focus-within{outline:3px solid #BE2E62;outline-offset:2px}
.kb-qtext{flex:1;font-weight:700}
.kb-qcheck{flex:none;width:28px;height:28px;border-radius:50%;background:#2E8B6B;color:#fff;display:grid;place-items:center;font-weight:800}
.kb-quest-foot{display:flex;align-items:center;gap:12px;margin-top:12px}
.kb-quest-foot .kb-bar{flex:1;margin-top:0}
.kb .kb-quest-rm{display:block;margin:6px auto 0;font-size:14px}
.kb-today-empty{text-align:center;display:flex;flex-direction:column;gap:10px;margin-bottom:14px}
.kb-today-empty p{margin:0;font-weight:800;font-size:18px}
.kb .kb-today-empty .kb-btn{flex:none}
.kb .kb-more{width:100%;flex:none;margin-bottom:8px}
.kb .kb-pickrow{width:100%;text-align:left}
.kb-pickplus{flex:none;width:36px;height:36px;border-radius:50%;background:#BE2E62;color:#fff;display:grid;place-items:center;font-size:22px;font-weight:800}
.kb-choose{max-height:48dvh;overflow:auto;margin-top:10px;padding:2px}
.kb :focus-visible{outline:3px solid #BE2E62;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.kb *,.kb *::before,.kb *::after{animation:none!important;transition:none!important}}
`;
