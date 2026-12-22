/* Buqsha (بقشة): the approved Figma UI built as a working front end.
   Plain JS, no libraries. Every screen is a function that returns its markup;
   taps are handled with data-go (open a screen), data-back, data-tab and data-act. */
(() => {
  const app = document.getElementById('app');
  if (window.self === window.top) document.body.classList.add('standalone');

  /* ---------- icons (line style, 24px grid) ---------- */
  const P = {
    back: 'M5 12h14M13 6l6 6-6 6',
    fwd: 'M19 12H5M11 6l-6 6 6 6',
    bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
    pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    chevD: 'M6 9l6 6 6-6', chevL: 'M15 18l-6-6 6-6', chevR: 'M9 18l6-6-6-6',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    flame: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z',
    check: 'M20 6 9 17l-5-5',
    bike: 'M5.5 20a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18.5 20a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 17.5V14l-3-3 4-3 2 3h2',
    box: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7 12 12l8.7-5M12 22V12',
    cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    meal: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7',
    leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10zM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12',
    heart: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z',
    sparkle: 'M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z',
    user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    card: 'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
    chat: 'M7.9 20A9 9 0 1 0 4 16.1L2 22z',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    upc: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16V8M8.5 11.5 12 8l3.5 3.5',
    gear: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    receipt: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM8 8h8M8 12h8M8 16h5',
    swap: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',
    star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
    close: 'M18 6 6 18M6 6l12 12',
    plus: 'M12 5v14M5 12h14',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    note: 'M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5zM15 3v6h6M8 13h8M8 17h5',
    allergy: 'M2 2l20 20M12 6v14M12 10c-2.5 0-4-1.5-4-4M12 10c2.5 0 4-1.5 4-4M12 15c-2.5 0-4-1.5-4-4M16 11c0 .9-.2 1.6-.6 2.2M12 6c0-2 1-3 2-4',
    tag: 'M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4zM7.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',
    pause: 'M10 4H6v16h4zM18 4h-4v16h4z',
    del: 'M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM18 9l-6 6M12 9l6 6',
    ok: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3',
    house: 'M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM9 21v-7h6v7',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  };
  const I = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const SAR = n => `<span class="sar"><span class="num">${n}</span><svg class="riyal" viewBox="0 0 18 18" aria-label="ريال"><path d="M10.813 15.3714C10.5503 15.9494 10.3664 16.58 10.3007 17.25L15.8839 16.0677C16.1466 15.4765 16.3174 14.8459 16.3831 14.176L10.813 15.3714ZM15.8839 12.5076C16.1466 11.9295 16.3174 11.299 16.3831 10.629L12.0348 11.5486V9.77508L15.8839 8.96059C16.1466 8.38256 16.3174 7.73885 16.3831 7.08201L12.0348 8.00159V1.61704C11.3779 1.98487 10.7868 2.48408 10.3007 3.07524V8.36943L8.56663 8.73726V0.75C7.89665 1.11783 7.30548 1.61704 6.83255 2.2082V9.1051L2.94402 9.93272C2.68128 10.5239 2.49736 11.1545 2.43168 11.8244L6.83255 10.8786V13.125L2.11639 14.1234C1.85365 14.7014 1.68287 15.3451 1.61719 16.002L6.54354 14.9642C6.95079 14.8722 7.29235 14.6357 7.51568 14.3073L8.42212 12.9674C8.51408 12.836 8.56663 12.6652 8.56663 12.4813V10.5107L10.3007 10.1429V13.703L15.8839 12.5076Z"/></svg></span>`;
  const N = n => `<span class="num">${n}</span>`;

  /* ---------- data ---------- */
  const MEALS = {
    chicken: { short: 'دجاج مشوي بالليمون', name: 'دجاج مشوي بالليمون مع رز بسمتي', kcal: 520, fat: 14, carb: 62, pro: 38, img: 'plate-chicken.webp', ing: ['صدر دجاج', 'رز بسمتي', 'ليمون', 'ثوم', 'خضار مشوية', 'زعتر'] },
    pasta: { short: 'باستا بالخضار', name: 'باستا بالخضار وصدر دجاج', kcal: 490, fat: 12, carb: 58, pro: 34, img: 'plate-pasta.webp', ing: ['صلصة طماطم', 'صدر دجاج', 'مكرونة بيني', 'فلفل ملوّن', 'ريحان', 'ثوم'] },
    salad: { short: 'سلطة دجاج', name: 'سلطة دجاج مشوي بالأفوكادو', kcal: 430, fat: 18, carb: 22, pro: 36, img: 'plate-salad.webp', tag: 'قليلة الكارب', ing: ['دجاج مشوي', 'أفوكادو', 'خس', 'طماطم كرزية', 'رز أسود', 'ذرة'] },
    rice: { short: 'رز ولحم بالخلطة', name: 'رز ولحم بالخلطة', kcal: 560, fat: 19, carb: 64, pro: 36, img: 'plate-chicken.webp', thumb: 'plate-rice.webp', ing: ['لحم غنم', 'رز بسمتي', 'بصل محمّر', 'مكسرات', 'بهارات الخلطة'] },
  };
  const WEEK = [
    { d: 13, n: 'الأحد', s: 'أحد' }, { d: 14, n: 'الاثنين', s: 'اثنين' }, { d: 15, n: 'الثلاثاء', s: 'ثلاثاء' },
    { d: 16, n: 'الأربعاء', s: 'أربعاء' }, { d: 17, n: 'الخميس', s: 'خميس' },
  ];
  const PRICE = { monthly: { 1: 800, 2: 1440 }, weekly: { 1: 225, 2: 400 } };
  const PER = { monthly: { 1: 40, 2: 36 }, weekly: { 1: 45, 2: 40 } };
  const COUNT = { monthly: { 1: 20, 2: 40 }, weekly: { 1: 5, 2: 10 } };
  const APAY = '<img class="plogo pimg" src="pay/apple.svg" alt="Apple Pay" width="52" height="34">';
  const MADA = '<img class="plogo pimg" src="pay/mada.svg" alt="mada" width="52" height="34">';
  const VISA = '<img class="plogo pimg" src="pay/visa.svg" alt="Visa" width="52" height="34">';
  const PREF_ALG = ['الجلوتين', 'المكسرات', 'الحليب واللاكتوز', 'السمسم', 'المأكولات البحرية', 'البيض', 'الصويا'];
  const ILL_NEXT = `<svg class="ill-next" viewBox="0 0 224 164" aria-hidden="true">
    <path class="blob" d="M62 22C92 8 150 10 186 18c14 4 14 30 13 58-1 30-12 62-44 80-30 16-72 10-98-8C30 134 22 104 26 80c4-26 16-48 36-58z" fill="#fbe3dc"/>
    <g class="rays" stroke="#2e2a24" stroke-width="2.6" stroke-linecap="round"><path d="M34 6l6 14"/><path d="M18 25l12 11"/><path d="M5 53l16 4"/></g>
    <circle class="bub" cx="31" cy="116" r="5" fill="none" stroke="#2e2a24" stroke-width="2.4"/>
    <g class="tick" stroke="#f6c445" stroke-width="3" stroke-linecap="round"><path d="M14 124l4 12"/><path d="M20 122l5 14"/><path d="M26 124l4 12"/></g>
    <g class="hat">
      <path class="top" d="M84 100c-18 0-28-10-28-21 0-10 6-16 10-18-2-16 10-26 23-26 7 0 13 2 17 4 4-10 14-14 23-14 11 0 18 7 21 16 4-3 10-4 14-4 10 0 18 6 18 14 6 6 8 14 8 24 0 14-8 25-26 25z" fill="#fffaf0"/>
      <path d="M86 105l4 40h70l4-40z" fill="#f6c7b9"/>
      <g fill="none" stroke="#2e2a24" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
        <path class="top" d="M80 95c-18 0-28-10-28-21 0-10 6-16 10-18-2-16 10-26 23-26 7 0 13 2 17 4 4-10 14-14 23-14 11 0 18 7 21 16 4-3 10-4 14-4 10 0 18 6 18 14 6 6 8 14 8 24 0 14-8 25-26 25z"/>
        <path d="M78 95l4 40q1 5 6 5h64q5 0 6-5l2-40"/>
        <path d="M104 107q-2 11 0 24M134 107q2 11 0 24"/>
      </g>
    </g>
    <g transform="translate(196 54)"><g class="clock">
      <circle cx="3" cy="3" r="19" fill="#f6c445"/>
      <circle r="18" fill="none" stroke="#2e2a24" stroke-width="2.6"/>
      <path class="hh" d="M0 0l-3-11" stroke="#2e2a24" stroke-width="2.6" stroke-linecap="round"/>
      <path class="mh" d="M0 0l9 5" stroke="#2e2a24" stroke-width="2.6" stroke-linecap="round"/>
    </g></g>
    <path d="M37 159h163" stroke="#2e2a24" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  // Onboarding illustrations: vectors copied from the Figma file, animated with CSS
  const ILL_SVG = {"bowl": "<path class=\"blob\" d=\"M70 120C120 70 250 80 290 140C330 200 300 300 230 320C160 340 60 320 40 250C24 190 40 150 70 120Z\" fill=\"#FDE6DC\"/><g class=\"rays\"><path style=\"--i:0\" class=\"ray\" pathLength=\"100\" d=\"M31.046 158.697L12.2522 151.857\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:1\" class=\"ray\" pathLength=\"100\" d=\"M49.1272 123.964L32.7441 112.492\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:2\" class=\"ray\" pathLength=\"100\" d=\"M75.5818 95.0933L62.7261 79.7725\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:3\" class=\"ray\" pathLength=\"100\" d=\"M268.418 95.0933L281.274 79.7725\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:4\" class=\"ray\" pathLength=\"100\" d=\"M294.873 123.964L311.256 112.492\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:5\" class=\"ray\" pathLength=\"100\" d=\"M312.954 158.697L331.748 151.857\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"steam\"><path class=\"st s0\" pathLength=\"100\" d=\"M128 120C118 108 138 96 128 84C118 72 136 64 130 56\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"st s1\" pathLength=\"100\" d=\"M170 104C160 92 180 80 170 68C160 56 178 48 172 40\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"st s2\" pathLength=\"100\" d=\"M212 120C202 108 222 96 212 84C202 72 220 64 214 56\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"bowl\"><path d=\"M44 190C44 172 300 172 300 190C300 206 44 206 44 190Z\" fill=\"#F9CFC0\"/><path d=\"M44 190C44 172 300 172 300 190C300 206 44 206 44 190Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M62 192C62 160 96 140 124 150C136 124 176 116 196 136C214 122 254 128 262 156C280 158 292 176 284 194L62 192Z\" fill=\"#FFF7EA\"/><path d=\"M62 192C62 160 96 140 124 150C136 124 176 116 196 136C214 122 254 128 262 156C280 158 292 176 284 194L62 192Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><g class=\"rice\"><path d=\"M96 170L101 168\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M110 178L115 176\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M128 166L133 164\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M146 176L151 174\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M118 186L123 184\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M138 190L143 188\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M104 190L109 188\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"meat\"><path d=\"M191 153L235 143L239 157L195 167L191 153Z\" fill=\"#B8693A\"/><path d=\"M188 150L232 140L236 154L192 164L188 150Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M199 171L247 161L251 175L203 185L199 171Z\" fill=\"#B8693A\"/><path d=\"M196 168L244 158L248 172L200 182L196 168Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M204 152L210 160M218 149L224 157M214 170L220 178M228 166L234 174\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"leaf f0\"><path d=\"M143 153C143 129 169 119 179 123C181 143 165 157 143 153Z\" fill=\"#5FAE6A\"/><path d=\"M140 150C140 126 166 116 176 120C178 140 162 154 140 150Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M142 148L170 126\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"leaf f1\"><path d=\"M255 171C265 151 289 153 295 161C287 179 267 183 255 171Z\" fill=\"#A8D69A\"/><path d=\"M252 168C262 148 286 150 292 158C284 176 264 180 252 168Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"tom m0\"><path d=\"M90 159C96.0753 159 101 163.925 101 170C101 176.075 96.0753 181 90 181C83.9247 181 79 176.075 79 170C79 163.925 83.9247 159 90 159Z\" fill=\"#E2552F\"/><path d=\"M88 157C94.0753 157 99 161.925 99 168C99 174.075 94.0753 179 88 179C81.9247 179 77 174.075 77 168C77 161.925 81.9247 157 88 157Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M85 161L90 159\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"white\"/></g><g class=\"tom m1\"><path d=\"M268 175C272.971 175 277 179.029 277 184C277 188.971 272.971 193 268 193C263.029 193 259 188.971 259 184C259 179.029 263.029 175 268 175Z\" fill=\"#E2552F\"/><path d=\"M266 173C270.971 173 275 177.029 275 182C275 186.971 270.971 191 266 191C261.029 191 257 186.971 257 182C257 177.029 261.029 173 266 173Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M263 177L268 175\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"white\"/></g><path d=\"M47 203C53 275 111 319 179 319C247 319 305 275 311 203C237 217 121 217 47 203Z\" fill=\"#E2552F\"/><path d=\"M40 196C46 268 104 312 172 312C240 312 298 268 304 196C230 210 114 210 40 196Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"march\" d=\"M70 236C130 252 214 252 274 236\" stroke-width=\"2.2\" stroke-dasharray=\"2 9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFF7EA\"/><path d=\"M62 206C120 220 224 220 282 206\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M136 314H216L210 334H142L136 314Z\" fill=\"#F9CFC0\"/><path d=\"M132 310H212L206 330H138L132 310Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><path class=\"gnd\" pathLength=\"100\" d=\"M56 344C90 336 120 352 160 344C200 336 250 352 292 342\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"scrib\" pathLength=\"100\" d=\"M34 120C44 106 56 118 48 126C40 134 36 114 52 108C60 104 66 110 68 114\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path class=\"scrib c2\" pathLength=\"100\" d=\"M280 92C289 79.4 299.8 90.2 292.6 97.4C285.4 104.6 281.8 86.6 296.2 81.2C303.4 77.6 308.8 83 310.6 86.6\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><g class=\"hatch\"><path style=\"--i:0\" class=\"hl\" pathLength=\"100\" d=\"M292 284L300 268\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:1\" class=\"hl\" pathLength=\"100\" d=\"M298 284L306 268\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:2\" class=\"hl\" pathLength=\"100\" d=\"M304 284L312 268\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:3\" class=\"hl\" pathLength=\"100\" d=\"M290 273L310 271\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:4\" class=\"hl\" pathLength=\"100\" d=\"M290 279L310 277\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/></g><g class=\"hatch h2\"><path style=\"--i:0\" class=\"hl\" pathLength=\"100\" d=\"M30 290L37 276\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:1\" class=\"hl\" pathLength=\"100\" d=\"M36 290L43 276\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:2\" class=\"hl\" pathLength=\"100\" d=\"M42 290L49 276\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:3\" class=\"hl\" pathLength=\"100\" d=\"M28 281L46 279\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:4\" class=\"hl\" pathLength=\"100\" d=\"M28 287L46 285\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/></g><path class=\"twk\" d=\"M60 68C63.3138 68 66 70.6862 66 74C66 77.3138 63.3138 80 60 80C56.6862 80 54 77.3138 54 74C54 70.6862 56.6862 68 60 68Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"twk t2\" d=\"M300 305C302.761 305 305 307.239 305 310C305 312.761 302.761 315 300 315C297.239 315 295 312.761 295 310C295 307.239 297.239 305 300 305Z\" fill=\"#FFC93C\"/>", "building": "<path class=\"blob\" d=\"M70 120C120 70 250 80 290 140C330 200 300 300 230 320C160 340 60 320 40 250C24 190 40 150 70 120Z\" fill=\"#FDE6DC\"/><g class=\"route-w\"><path class=\"route\" d=\"M128 190C120 140 160 120 180 140C200 160 170 180 186 120C196 90 216 88 226 92\" stroke-width=\"2.6\" stroke-dasharray=\"2 8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"tower\"><path d=\"M204 132L306 126L310 346H200L204 132Z\" fill=\"#FFF7EA\"/><path d=\"M198 126L300 120L304 340H194L198 126Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M198 146L300 140\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:0\" class=\"lit\" d=\"M243 163H259V179H243V163Z\" fill=\"#FFC93C\"/><path style=\"--i:1\" class=\"lit\" d=\"M215 193H231V209H215V193Z\" fill=\"#FFC93C\"/><path style=\"--i:2\" class=\"lit\" d=\"M271 223H287V239H271V223Z\" fill=\"#FFC93C\"/><path style=\"--i:3\" class=\"lit\" d=\"M243 253H259V269H243V253Z\" fill=\"#FFC93C\"/><path style=\"--i:4\" class=\"lit\" d=\"M215 283H231V299H215V283Z\" fill=\"#FFC93C\"/><path d=\"M212 160H228V176H212V160Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M240 160H256V176H240V160Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M268 160H284V176H268V160Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M212 190H228V206H212V190Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M240 190H256V206H240V190Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M268 190H284V206H268V190Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M212 220H228V236H212V220Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M240 220H256V236H240V220Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M268 220H284V236H268V220Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M212 250H228V266H212V250Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M240 250H256V266H240V250Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M268 250H284V266H268V250Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M212 280H228V296H212V280Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M240 280H256V296H240V280Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M268 280H284V296H268V280Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"door\" d=\"M239 343V315C239 303 263 303 263 315V343\" fill=\"#E2552F\"/><path d=\"M236 340V312C236 300 260 300 260 312V340\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M300 200L330 204V340\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M308 222L320 223M308 246L320 247M308 270L320 271\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"pinw\"><g class=\"pin\"><path d=\"M254 45C275 45 285 61 283 75C281 93 255 115 255 115C255 115 227 93 225 75C223 59 235 45 254 45Z\" fill=\"#E2552F\"/><path d=\"M249 40C270 40 280 56 278 70C276 88 250 110 250 110C250 110 222 88 220 70C218 54 230 40 249 40Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M249 59C253.971 59 258 63.0293 258 68C258 72.9707 253.971 77 249 77C244.029 77 240 72.9707 240 68C240 63.0293 244.029 59 249 59Z\" fill=\"#FFF7EA\"/><path d=\"M249 59C253.971 59 258 63.0293 258 68C258 72.9707 253.971 77 249 77C244.029 77 240 72.9707 240 68C240 63.0293 244.029 59 249 59Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g></g><g class=\"rays\"><path style=\"--i:0\" class=\"ray\" pathLength=\"100\" d=\"M205.774 58.2671L194.498 54.1628\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:1\" class=\"ray\" pathLength=\"100\" d=\"M219.432 38.762L211.718 29.5694\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:2\" class=\"ray\" pathLength=\"100\" d=\"M278.568 38.762L286.282 29.5694\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:3\" class=\"ray\" pathLength=\"100\" d=\"M292.226 58.2671L303.502 54.1628\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"speed\"><path style=\"--i:0\" class=\"sp\" pathLength=\"100\" d=\"M22 244L76 242\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:1\" class=\"sp\" pathLength=\"100\" d=\"M14 266L62 264\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:2\" class=\"sp\" pathLength=\"100\" d=\"M28 288L64 286\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"bag\"><path d=\"M92 214C92 186 132 186 132 214\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M79 219L159 213L165 323L77 327L79 219Z\" fill=\"#E2552F\"/><path d=\"M72 212L152 206L158 316L70 320L72 212Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M72 230L80 224L88 232L96 224L104 232L112 224L120 232L128 224L136 232L144 224L152 230\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><g class=\"leaf f0\"><path d=\"M101 289C101 261 131 255 137 261C137 283 119 295 101 289Z\" fill=\"#A8D69A\"/><path d=\"M98 286C98 258 128 252 134 258C134 280 116 292 98 286Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M100 284L126 262\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g></g><path class=\"gnd\" pathLength=\"100\" d=\"M50 340C90 334 130 346 170 340\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"gnd g2\" pathLength=\"100\" d=\"M186 344L330 342\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"scrib\" pathLength=\"100\" d=\"M40 120C50 106 62 118 54 126C46 134 42 114 58 108C66 104 72 110 74 114\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><g class=\"hatch h2\"><path style=\"--i:0\" class=\"hl\" pathLength=\"100\" d=\"M154 110L161 96\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:1\" class=\"hl\" pathLength=\"100\" d=\"M160 110L167 96\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:2\" class=\"hl\" pathLength=\"100\" d=\"M166 110L173 96\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:3\" class=\"hl\" pathLength=\"100\" d=\"M152 101L170 99\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><path style=\"--i:4\" class=\"hl\" pathLength=\"100\" d=\"M152 107L170 105\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/></g><path class=\"twk t2\" d=\"M60 171C62.7615 171 65 173.239 65 176C65 178.761 62.7615 181 60 181C57.2385 181 55 178.761 55 176C55 173.239 57.2385 171 60 171Z\" fill=\"#FFC93C\"/><path class=\"twk\" d=\"M170 345C172.761 345 175 347.239 175 350C175 352.761 172.761 355 170 355C167.239 355 165 352.761 165 350C165 347.239 167.239 345 170 345Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/>", "calendar": "<path class=\"blob\" d=\"M70 120C120 70 250 80 290 140C330 200 300 300 230 320C160 340 60 320 40 250C24 190 40 150 70 120Z\" fill=\"#FDE6DC\"/><g class=\"trail-w\"><path class=\"trail\" d=\"M40 160C30 120 70 100 90 120C110 140 80 160 76 136C72 104 120 84 160 82\" stroke-width=\"2.6\" stroke-dasharray=\"2 8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"cal\"><path d=\"M68.4551 166.325L263.186 143.266L283.033 324.224L88.1279 345.292L68.4551 166.325Z\" fill=\"#FFF7EA\"/><path d=\"M60.8716 159.962L255.603 136.902L275.45 317.861L80.5444 338.928L60.8716 159.962Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M65.2051 163.598L259.936 140.538L264.942 186.276L70.0361 207.344L65.2051 163.598Z\" fill=\"#E2552F\"/><path d=\"M60.8716 159.962L255.603 136.902L260.608 182.64L65.7026 203.707L60.8716 159.962Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M111.279 139.491C106.174 149.976 111.204 161.581 119.348 162.876\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M200.762 129.654C195.657 140.139 200.687 151.745 208.831 153.04\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"chk\" pathLength=\"100\" d=\"M228.007 211.592L234.595 218.042L244.245 202.14\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#5FAE6A\"/><path class=\"chk c1\" pathLength=\"100\" d=\"M192.144 214.729L198.732 221.18L208.382 205.278\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#5FAE6A\"/><g class=\"pp p0\"><path d=\"M163.205 205.215C169.807 204.638 175.628 209.521 176.205 216.124C176.783 222.726 171.899 228.546 165.297 229.124C158.694 229.702 152.874 224.818 152.297 218.215C151.719 211.613 156.603 205.793 163.205 205.215Z\" fill=\"#F9CFC0\"/><path d=\"M159.743 211.541L160.789 223.495M167.713 210.844L168.759 222.798\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"pp p1\"><path d=\"M127.342 208.353C133.944 207.775 139.765 212.659 140.342 219.261C140.92 225.864 136.036 231.684 129.434 232.261C122.831 232.839 117.011 227.955 116.434 221.353C115.856 214.751 120.74 208.93 127.342 208.353Z\" fill=\"#F9CFC0\"/><path d=\"M123.88 214.679L124.926 226.633M131.85 213.981L132.896 225.936\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><path d=\"M92.1762 219.46C94.377 219.267 96.317 220.895 96.5096 223.096C96.7021 225.297 95.0742 227.237 92.8734 227.43C90.6726 227.622 88.7326 225.994 88.54 223.793C88.3475 221.593 89.9754 219.653 92.1762 219.46Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M238.766 242.773C240.967 242.58 242.907 244.208 243.099 246.409C243.292 248.609 241.664 250.55 239.463 250.742C237.262 250.935 235.322 249.307 235.13 247.106C234.937 244.905 236.565 242.965 238.766 242.773Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M202.903 245.91C205.104 245.718 207.044 247.346 207.236 249.546C207.429 251.747 205.801 253.687 203.6 253.88C201.399 254.072 199.459 252.444 199.267 250.244C199.074 248.043 200.702 246.103 202.903 245.91Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M167.04 249.048C169.241 248.855 171.181 250.483 171.373 252.684C171.566 254.885 169.938 256.825 167.737 257.017C165.536 257.21 163.596 255.582 163.404 253.381C163.211 251.18 164.839 249.24 167.04 249.048Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M131.177 252.185C133.378 251.993 135.318 253.621 135.51 255.822C135.703 258.022 134.075 259.962 131.874 260.155C129.673 260.347 127.733 258.72 127.541 256.519C127.348 254.318 128.976 252.378 131.177 252.185Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M95.3139 255.323C97.5147 255.13 99.4547 256.758 99.6473 258.959C99.8398 261.16 98.2119 263.1 96.0111 263.293C93.8103 263.485 91.8703 261.857 91.6777 259.656C91.4852 257.456 93.1131 255.516 95.3139 255.323Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M241.903 278.636C244.104 278.443 246.044 280.071 246.237 282.272C246.429 284.473 244.802 286.413 242.601 286.605C240.4 286.798 238.46 285.17 238.267 282.969C238.075 280.768 239.703 278.828 241.903 278.636Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M206.04 281.773C208.241 281.581 210.181 283.209 210.374 285.409C210.566 287.61 208.938 289.55 206.738 289.743C204.537 289.935 202.597 288.307 202.404 286.107C202.212 283.906 203.84 281.966 206.04 281.773Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M170.177 284.911C172.378 284.718 174.318 286.346 174.511 288.547C174.703 290.748 173.075 292.688 170.875 292.88C168.674 293.073 166.734 291.445 166.541 289.244C166.349 287.043 167.977 285.103 170.177 284.911Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M134.315 288.048C136.515 287.856 138.455 289.484 138.648 291.685C138.841 293.885 137.213 295.825 135.012 296.018C132.811 296.211 130.871 294.583 130.678 292.382C130.486 290.181 132.114 288.241 134.315 288.048Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M98.4516 291.186C100.652 290.993 102.592 292.621 102.785 294.822C102.978 297.023 101.35 298.963 99.1488 299.156C96.948 299.348 95.008 297.72 94.8154 295.519C94.6229 293.319 96.2508 291.379 98.4516 291.186Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"badge\"><path d=\"M264 256C287.197 256 306 274.803 306 298C306 321.197 287.197 340 264 340C240.803 340 222 321.197 222 298C222 274.803 240.803 256 264 256Z\" fill=\"#FFC93C\"/><path d=\"M258 250C281.197 250 300 268.803 300 292C300 315.197 281.197 334 258 334C234.803 334 216 315.197 216 292C216 268.803 234.803 250 258 250Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"pz\" d=\"M244 272L248 272L248 312L244 312ZM268 272L272 272L272 312L268 312Z\" fill=\"#2B2620\" stroke=\"#2B2620\" stroke-width=\"3\" stroke-linejoin=\"round\"/></g><g class=\"rays\"><path style=\"--i:0\" class=\"ray\" pathLength=\"100\" d=\"M284 246.967L290 236.574\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:1\" class=\"ray\" pathLength=\"100\" d=\"M297.834 258.575L307.027 250.862\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:2\" class=\"ray\" pathLength=\"100\" d=\"M306.864 274.215L318.14 270.111\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:3\" class=\"ray\" pathLength=\"100\" d=\"M310 292H322\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path style=\"--i:4\" class=\"ray\" pathLength=\"100\" d=\"M306.864 309.785L318.14 313.889\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g><g class=\"planew\"><g class=\"plane\"><path d=\"M172 70L240 56L210 108L198 90L172 70Z\" fill=\"white\"/><path d=\"M168 66L236 52L206 104L194 86L168 66Z\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M171 69L197 89L189 103L171 69Z\" fill=\"#F9CFC0\"/><path d=\"M168 66L194 86L186 100L168 66Z\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path d=\"M194 86L236 52\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/></g></g><path class=\"scrib c2\" pathLength=\"100\" d=\"M270 110C280 96 292 108 284 116C276 124 272 104 288 98C296 94 302 100 304 104\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#E2552F\"/><g class=\"hatch\"><path style=\"--i:0\" class=\"hl\" pathLength=\"100\" d=\"M32 294L39 280\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:1\" class=\"hl\" pathLength=\"100\" d=\"M38 294L45 280\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:2\" class=\"hl\" pathLength=\"100\" d=\"M44 294L51 280\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:3\" class=\"hl\" pathLength=\"100\" d=\"M30 285L48 283\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/><path style=\"--i:4\" class=\"hl\" pathLength=\"100\" d=\"M30 291L48 289\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#FFC93C\"/></g><path class=\"twk t2\" d=\"M300 65C302.761 65 305 67.2385 305 70C305 72.7615 302.761 75 300 75C297.239 75 295 72.7615 295 70C295 67.2385 297.239 65 300 65Z\" fill=\"#FFC93C\"/><path class=\"twk\" d=\"M40 325C42.7615 325 45 327.239 45 330C45 332.761 42.7615 335 40 335C37.2385 335 35 332.761 35 330C35 327.239 37.2385 325 40 325Z\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/><path class=\"gnd\" pathLength=\"100\" d=\"M56 352C100 344 150 358 196 350C230 344 270 356 300 350\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#2B2620\"/>"};
  const ill = k => `<svg class="ill ill-${k}" viewBox="0 0 342 400" fill="none" aria-hidden="true">${ILL_SVG[k]}</svg>`;
  const ALLERGIES = ['المكسرات', 'الفول السوداني', 'البيض', 'الحليب واللاكتوز', 'الروبيان', 'السمك', 'القمح والجلوتين', 'الصويا', 'السمسم'];

  const S0 = () => ({
    period: 'monthly', meals: 1, phone: '', otp: '', name: '', start: 13, payBy: 'apple',
    allergies: new Set(['الحليب واللاكتوز', 'القمح والجلوتين']), prefAlg: new Set(['الحليب واللاكتوز', 'المأكولات البحرية']), diet: 'عادي',
    week: { 13: 'chicken', 14: 'pasta', 15: 'rice', 16: 'salad', 17: 'chicken' }, swapped: new Set(),
    menuDay: 14, mealDay: 14, menuTab: 'now', fav: new Set(), paused: new Set(), rate: 4, likes: new Set(['الطعم', 'الكمية مناسبة', 'قليلة الدهون']), repeat: true,
    notif: { order: true, menu: true, renew: true, promo: false }, readAll: false, loggedIn: false, eta: 12,
  });
  let st = S0();

  /* ---------- shell ---------- */
  app.innerHTML = `
    <div class="sbar"><b>9:41</b><span>
      <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
      <svg viewBox="0 0 16 12"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.3-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .7 3.6L2 4.9a8.5 8.5 0 0 1 6-2.4zm0 3.8c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4.4a6.6 6.6 0 0 0-4.7 1.9l1.3 1.3c.9-.8 2.1-1.3 3.4-1.3zm0 3.7c.4 0 .8.2 1.1.4L8 11.6 6.9 10.4c.3-.2.7-.4 1.1-.4z"/></svg>
      <svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="8" rx="2"/><path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4z" opacity=".5"/></svg>
    </span></div>
    <div class="hbar"></div>
    <nav class="tabs hide" aria-label="التنقل">
      <button data-tab="home">${I('home')}الرئيسية</button>
      <button data-tab="menu">${I('cal')}المنيو</button>
      <button data-tab="sub">${I('box')}اشتراكي</button>
      <button data-tab="account">${I('user')}حسابي</button>
    </nav>`;
  const tabs = app.querySelector('.tabs');

  const stack = [];
  let cur = null, curId = null, timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function render(id, anim, soft) {
    clearTimers();
    closeOverlay(true);
    const def = SCREENS[id];
    const out = typeof def === 'function' ? def() : def;
    const el = document.createElement('section');
    el.className = 'scr' + (out.cls ? ' ' + out.cls : '') + (out.tab ? ' has-tabs' : '');
    el.dataset.id = id;
    el.innerHTML = out.html;
    app.insertBefore(el, tabs);
    app.classList.toggle('on-red', !!out.red);
    tabs.classList.toggle('hide', !out.tab);
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === out.tab));
    const old = cur;
    if (old && anim) {
      el.classList.add('enter-' + anim);
      old.classList.add('leave-' + anim);
      old.style.pointerEvents = 'none';
      setTimeout(() => old.remove(), 400);
    } else if (old) old.remove();
    cur = el; curId = id;
    if (anim || !old) reveal(el); else if (soft) el.querySelectorAll('[data-soft]').forEach(n => n.classList.add('soft'));
    out.mount && out.mount(el);
  }
  /* gentle entrance: the blocks of a new screen rise in one after another */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GROUPS = '.chips, .hscroll, .ng, .ig, .fq, .opts, .tiles, .diet, .days, .menu-l, .pg, .list, .alts';
  function reveal(el) {
    if (calm.matches) return;
    let n = 0;
    const tag = (c, d) => { c.style.setProperty('--d', d.toFixed(2)); c.classList.add('rv'); c.addEventListener('animationend', e => { if (e.target === c && e.animationName === 'rvIn') c.classList.remove('rv'); }); };
    const walk = box => {
      for (const c of box.children) {
        if (n > 13) return;
        if (c.matches('.nav, .foot, .sbar, .art, style, script') || !c.offsetParent && getComputedStyle(c).display === 'none') continue;
        if (c.matches('.pad, .center, .body')) { walk(c); continue; }
        if (getComputedStyle(c).animationName !== 'none') continue;
        if (c.matches(GROUPS) && c.children.length > 1) { const base = n; [...c.children].slice(0, 8).forEach((k, j) => { if (getComputedStyle(k).animationName === 'none') tag(k, base + j * .45); }); n += 2; continue; }
        tag(c, n++);
      }
    };
    walk(el);
  }
  const go = (id, anim = 'push') => { if (curId) stack.push(curId); render(id, anim); };
  const back = () => { const id = stack.pop(); if (id) render(id, 'back'); };
  const reset = (id, anim = 'fade') => { stack.length = 0; render(id, anim); };
  const refresh = () => { const y = cur.scrollTop; render(curId, null, true); cur.scrollTop = y; };

  /* overlays */
  let ov = [];
  function closeOverlay(now) {
    ov.forEach(n => { if (now) n.remove(); else { n.classList.add('out'); setTimeout(() => n.remove(), 260); } });
    ov = [];
  }
  function sheet(html, cls = 'sheet') {
    closeOverlay(true);
    const s = document.createElement('div'); s.className = 'scrim'; s.dataset.act = 'closeSheet';
    const p = document.createElement('div'); p.className = cls; p.innerHTML = (cls.split(' ')[0] === 'sheet' ? '<div class="grab"></div>' : '') + html;
    app.append(s, p); ov = [s, p];
    return p;
  }
  let toastEl;
  function toast(html, opts = {}) {
    toastEl && toastEl.remove();
    const t = document.createElement('div');
    t.className = 'toast' + (opts.low ? ' low' : '');
    t.innerHTML = `<div class="ic">${I('check')}</div><div class="grow">${html}</div>${opts.undo ? '<button data-act="undo">تراجع</button>' : ''}`;
    app.append(t); toastEl = t;
    const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 260); };
    setTimeout(kill, opts.ms || 3200);
    return t;
  }

  /* ---------- shared pieces ---------- */
  const nav = (title = '', end = '<span class="navgap"></span>', backAct = 'data-back') =>
    `<div class="nav"><button class="cbtn" ${backAct} aria-label="رجوع">${I('back')}</button>${title ? `<h3>${title}</h3>` : ''}${end}</div>`;
  const prog = (step, frac = 1) => {
    const names = ['باقتك', 'حسابك', 'التوصيل والدفع'];
    return `<div class="prog">${names.map((n, i) => `<div class="${i < step ? 'done' : i === step ? 'on' : ''}"><i><b style="width:${i < step ? 100 : i === step ? Math.round(frac * 100) : 0}%"></b></i><span>${n}${i < step ? I('check') : ''}</span></div>`).join('')}</div>`;
  };
  const numpad = () => `<div class="kb num">${[['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']].map(([d, l]) => `<button data-act="key" data-k="${d}"><b>${d}</b>${l ? `<small>${l}</small>` : ''}</button>`).join('')}<span></span><button class="k0" data-act="key" data-k="0"><b>0</b></button><button class="kx" data-act="key" data-k="x" aria-label="مسح">${I('fwd')}</button></div>`;
  const fmtPhone = d => [d.slice(0, 2), d.slice(2, 5), d.slice(5, 9)].filter(Boolean).join(' ');
  const kcal = n => `<span class="kcal">${I('flame')}${N(n)} سعرة</span>`;
  const mealOf = d => MEALS[st.week[d]];
  const dayOf = d => WEEK.find(w => w.d === d);
  const planName = () => `${st.period === 'monthly' ? 'الباقة الشهرية' : 'الباقة الأسبوعية'}`;
  const mealsTxt = m => (m === 1 ? 'وجبة واحدة' : 'وجبتين');

  /* ---------- screens ---------- */
  const SCREENS = {
    splash: () => ({
      red: true, cls: 'splash',
      html: `<div class="rings"><i></i><i></i></div>
        ${[['meal', 48, 86], ['leaf', 300, 150], ['clock', 40, 600], ['bike', 310, 640], ['cal', 170, 110], ['heart', 70, 330], ['sparkle', 318, 420], ['box', 190, 700]]
          .map(([n, x, y], k) => `<span class="floaty f${k}" style="left:${x}px;top:${y}px">${I(n)}</span>`).join('')}
        <div class="logo" role="img" aria-label="شعار بقشة"></div><p>وجباتك اليومية توصلك دوامك</p>
        <div class="dots"><i class="on"></i><i></i><i></i></div>`,
      mount: el => { el.dataset.go = 'onb1'; later(() => curId === 'splash' && go('onb1', 'fade'), 2600); },
    }),

    onb1: () => onb(0), onb2: () => onb(1), onb3: () => onb(2),

    browse: () => ({
      cls: 'browse',
      mount: el => {
        const sl = el.querySelector('.bslider'), dots = el.querySelectorAll('.bdots i');
        if (!sl) return;
        const slides = [...sl.children], W = () => sl.clientWidth;
        let cur = 0, t = 0;
        const show = k => {
          if (k === cur) return;
          cur = k;
          slides.forEach((x, j) => x.classList.toggle('on', j === k));
          dots.forEach((d, j) => d.classList.toggle('on', j === k % 3));
        };
        // the last slide is a copy of the first: when it is reached, jump back without a jump you can see
        let st = 0;
        sl.addEventListener('scroll', () => {
          // the content starts coming in as soon as the new banner is more than half in view
          const near = Math.round(sl.scrollLeft / W());
          if (near !== slides.length - 1) show(near);
          else { slides.at(-1).classList.add('on'); dots.forEach((d, j) => d.classList.toggle('on', j === 0)); }
          clearTimeout(st);
          st = setTimeout(() => {
            const k = Math.round(sl.scrollLeft / W());
            if (k === slides.length - 1) {
              // the copy of the first banner is showing: swap to the real first one with its content already in place
              slides[0].style.transition = 'none'; slides[0].querySelectorAll('*').forEach(e => { e.style.transition = 'none'; });
              cur = -1; show(0); sl.scrollTo({ left: 0, behavior: 'instant' });
              requestAnimationFrame(() => { slides[0].querySelectorAll('*').forEach(e => { e.style.transition = ''; }); slides.at(-1).classList.remove('on'); });
            }
            else show(k);
          }, 90);
        }, { passive: true });
        const next = () => { clearTimeout(t); t = later(() => { sl.scrollTo({ left: (Math.round(sl.scrollLeft / W()) + 1) * W(), behavior: 'smooth' }); next(); }, 6500); };
        // a finger on the banner stops the timer; it starts again after letting go
        sl.addEventListener('pointerdown', () => clearTimeout(t), { passive: true });
        sl.addEventListener('touchstart', () => clearTimeout(t), { passive: true });
        sl.addEventListener('pointerup', next, { passive: true });
        sl.addEventListener('touchend', next, { passive: true });
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) next();
      },
      html: `<div class="hello"><div class="t1">حيّاك الله</div><div class="t2">اكتشف أكلاتنا وباقاتنا</div><button class="av" data-go="login" aria-label="تسجيل الدخول">${I('user')}</button></div>
        <div class="bslider" dir="ltr"><div class="bslide on"><img class="bg" src="banner-bg.webp" alt=""><img class="pl" src="plate-salad.webp" alt=""><div class="burst" aria-hidden="true"><svg viewBox="0 0 116 115"><path d="M65.9306 5.99999L72.9519 15.6953L84.7949 13.952L86.9143 25.7336L98.3409 29.3015L95.1385 40.8359L103.886 49.0082L95.9957 58.0109L100.331 69.1692L89.316 73.857L88.3803 85.7911L76.4225 85.2356L70.4014 95.5819L59.8688 89.8931L49.9549 96.6023L42.9336 86.907L31.0905 88.6503L28.9712 76.8687L17.5445 73.3008L20.7469 61.7664L11.9999 53.5941L19.8898 44.5914L15.5548 33.4332L26.5695 28.7453L27.5052 16.8112L39.463 17.3667L45.4841 7.02043L56.0167 12.7092L65.9306 5.99999Z" fill="#FFC93D"/></svg></div><img class="stxt" src="sticker-text.webp" alt="من 40 ريال للوجبة"><img class="tg" src="b-tag.webp" alt="جديد في جدة"><img class="tt" src="b-title.webp" alt="وجبتك اليومية توصلك دوامك"><img class="ct" src="b-cta.webp" alt=""><button class="hit" data-go="plans" aria-label="اشترك الآن"></button></div><div class="bslide" aria-hidden="true"><img class="bg" src="banner-bg.webp" alt=""><img class="pl" src="plate-salad.webp" alt=""><div class="burst" aria-hidden="true"><svg viewBox="0 0 116 115"><path d="M65.9306 5.99999L72.9519 15.6953L84.7949 13.952L86.9143 25.7336L98.3409 29.3015L95.1385 40.8359L103.886 49.0082L95.9957 58.0109L100.331 69.1692L89.316 73.857L88.3803 85.7911L76.4225 85.2356L70.4014 95.5819L59.8688 89.8931L49.9549 96.6023L42.9336 86.907L31.0905 88.6503L28.9712 76.8687L17.5445 73.3008L20.7469 61.7664L11.9999 53.5941L19.8898 44.5914L15.5548 33.4332L26.5695 28.7453L27.5052 16.8112L39.463 17.3667L45.4841 7.02043L56.0167 12.7092L65.9306 5.99999Z" fill="#FFC93D"/></svg></div><img class="stxt" src="sticker-text.webp" alt="من 40 ريال للوجبة"><img class="tg" src="b-tag.webp" alt="جديد في جدة"><img class="tt" src="b-title.webp" alt="وجبتك اليومية توصلك دوامك"><img class="ct" src="b-cta.webp" alt=""><button class="hit" data-go="plans" aria-label="اشترك الآن"></button></div><div class="bslide" aria-hidden="true"><img class="bg" src="banner-bg.webp" alt=""><img class="pl" src="plate-salad.webp" alt=""><div class="burst" aria-hidden="true"><svg viewBox="0 0 116 115"><path d="M65.9306 5.99999L72.9519 15.6953L84.7949 13.952L86.9143 25.7336L98.3409 29.3015L95.1385 40.8359L103.886 49.0082L95.9957 58.0109L100.331 69.1692L89.316 73.857L88.3803 85.7911L76.4225 85.2356L70.4014 95.5819L59.8688 89.8931L49.9549 96.6023L42.9336 86.907L31.0905 88.6503L28.9712 76.8687L17.5445 73.3008L20.7469 61.7664L11.9999 53.5941L19.8898 44.5914L15.5548 33.4332L26.5695 28.7453L27.5052 16.8112L39.463 17.3667L45.4841 7.02043L56.0167 12.7092L65.9306 5.99999Z" fill="#FFC93D"/></svg></div><img class="stxt" src="sticker-text.webp" alt="من 40 ريال للوجبة"><img class="tg" src="b-tag.webp" alt="جديد في جدة"><img class="tt" src="b-title.webp" alt="وجبتك اليومية توصلك دوامك"><img class="ct" src="b-cta.webp" alt=""><button class="hit" data-go="plans" aria-label="اشترك الآن"></button></div><div class="bslide" aria-hidden="true"><img class="bg" src="banner-bg.webp" alt=""><img class="pl" src="plate-salad.webp" alt=""><div class="burst" aria-hidden="true"><svg viewBox="0 0 116 115"><path d="M65.9306 5.99999L72.9519 15.6953L84.7949 13.952L86.9143 25.7336L98.3409 29.3015L95.1385 40.8359L103.886 49.0082L95.9957 58.0109L100.331 69.1692L89.316 73.857L88.3803 85.7911L76.4225 85.2356L70.4014 95.5819L59.8688 89.8931L49.9549 96.6023L42.9336 86.907L31.0905 88.6503L28.9712 76.8687L17.5445 73.3008L20.7469 61.7664L11.9999 53.5941L19.8898 44.5914L15.5548 33.4332L26.5695 28.7453L27.5052 16.8112L39.463 17.3667L45.4841 7.02043L56.0167 12.7092L65.9306 5.99999Z" fill="#FFC93D"/></svg></div><img class="stxt" src="sticker-text.webp" alt="من 40 ريال للوجبة"><img class="tg" src="b-tag.webp" alt="جديد في جدة"><img class="tt" src="b-title.webp" alt="وجبتك اليومية توصلك دوامك"><img class="ct" src="b-cta.webp" alt=""><button class="hit" data-go="plans" aria-label="اشترك الآن"></button></div></div>
        <div class="dots bdots"><i class="on"></i><i></i><i></i></div>
        <div class="bsec"><span class="h">الباقات</span><div class="row"><span class="lbl">شهري</span><span class="save">${I('tag')}وفّر ${N('11%')}</span><button class="sw ${st.period === 'monthly' ? 'on' : ''}" data-act="period" aria-label="شهري"></button></div></div>
        <div class="plans">${[1, 2].map(m => `<button class="plan ${st.meals === m ? 'on' : ''}" data-act="meals" data-m="${m}"><div class="top"><h5>${m === 1 ? 'وجبة' : 'وجبتين'}</h5><span class="radio ${st.meals === m ? 'on' : ''}"></span></div><div class="ds">باليوم، بسعر ${N(PER[st.period][m])} ريال للوجبة</div><div class="amt"><b>${SAR(PRICE[st.period][m])}</b><small>${st.period === 'monthly' ? 'بالشهر' : 'بالأسبوع'}</small></div></button>`).join('')}</div>
        <div class="bsec m"><span class="h">منيو هالأسبوع</span><button class="link" data-act="browseMenu">عرض الكل</button></div>
        <div class="hscroll">${WEEK.map(w => { const m = mealOf(w.d); const img = { 13: 'plate-dark.webp', 14: 'plate-veg.webp' }[w.d] || m.img; return `<button class="mcard" data-act="openMeal" data-d="${w.d}"><div class="pic"><img src="${img}" alt=""></div><div class="b"><div class="tx"><div class="nm">${w.d === 15 ? 'أرز ولحم بالصوص' : m.short}</div>${kcal(m.kcal)}</div><span class="mt"><span class="dtile"><small>${w.n}</small><b>${N(w.d)}</b><span>ديسمبر</span></span></span></div></button>`; }).join('')}</div>
        <div class="foot panel"><button class="btn sm" data-go="plans">اشترك الآن ${I('fwd')}</button></div>`,
    }),

    plans: () => ({
      cls: 'plans-scr',
      html: `${nav()}${prog(0)}
        <div class="pad hd"><h1 class="h1">اختر باقتك</h1><p class="sub">تقدر ترقّيها أو توقفها أي وقت</p></div>
        <div class="pad row between per"><b>مدة الاشتراك</b><div class="row"><span class="lbl">شهري</span><span class="save">${I('tag')}وفّر ${N('11%')}</span><button class="sw ${st.period === 'monthly' ? 'on' : ''}" data-act="period" aria-label="شهري"></button></div></div>
        <div class="pad"><b class="q">كم وجبة باليوم؟</b>
          ${[1, 2].map(m => `<button class="pcard ${st.meals === m ? 'on' : ''}" data-act="meals" data-m="${m}"><span class="radio"></span><div class="grow"><h5>${mealsTxt(m)}</h5><div class="ds">${N(COUNT[st.period][m])} وجبة بسعر ${N(PER[st.period][m])} ريال للوجبة</div></div><div class="amt">${SAR(PRICE[st.period][m])}</div></button>`).join('')}
          <ul class="feat"><li><span class="ic">${I('meal')}</span>طبق رئيسي + سلطة أو مقبلات + مشروب</li><li><span class="ic">${I('flame')}</span>قليلة السعرات، ومكتوبة على كل وجبة</li><li><span class="ic">${I('bike')}</span>توصيل من الأحد للخميس بين 10 و12</li><li class="hl"><span class="ic">${I('allergy')}</span>عندك حساسية؟ تحددها بعد الاشتراك ونبدّل الوجبة</li></ul>
          <button class="btn go" data-go="phone">متابعة بـ ${N(PRICE[st.period][st.meals])} ريال ${I('fwd')}</button></div>`,
    }),

    phone: () => phoneScreen(false),
    login: () => phoneScreen(true),
    otp: () => otpScreen(false),
    loginOtp: () => otpScreen(true),

    name: () => ({
      cls: 'auth nm',
      html: `${nav()}${prog(1)}
        <div class="pad hd"><h1 class="h1">وش نسميك؟</h1><p class="sub">عشان المندوب يعرف لمن الطلب</p>
          <div class="pfield"><label>الاسم الكامل</label><div class="box nbox">${I('user')}<span data-out>${nameVal()}</span></div><p class="terms">يظهر على كيس الطلب</p></div></div>
        <div class="pad abtn"><button class="btn" data-act="nameNext">متابعة ${I('fwd')}</button></div>
        <div class="kb ar">${['ض ص ث ق ف غ ع ه خ ح ج', 'ش س ي ب ل ا ت ن م ك ط', 'ئ ء ؤ ر ل ا ى ة و ز ظ'].map(r => `<div class="r">${r.split(' ').map(c => `<button data-act="ch" data-c="${c}">${c}</button>`).join('')}</div>`).join('')}
          <div class="r"><button class="g" data-act="fillName">123</button><button class="w" data-act="ch" data-c=" ">مسافة</button><button class="g" data-act="nameNext">إدخال</button></div></div>`,
    }),

    address: () => ({
      cls: 'addr',
      html: `<div class="mapbg"><div class="pin"><div class="tag">برج الجميح</div><div class="dot"></div></div><button class="locate" data-act="toastLoc" aria-label="موقعي">${I('pin')}</button></div>
        <div class="nav mapnav"><button class="cbtn" data-back aria-label="رجوع">${I('back')}</button></div>
        <div class="sheet-fixed"><i class="grab"></i>${prog(2, 1 / 3)}
          <div class="pad"><div class="row between ttl"><h1 class="h1">وين دوامك؟</h1><button class="link" data-act="toastLoc">تغيير</button></div>
            <div class="aline">${I('pin')}حي الروضة، شارع الأمير سلطان، جدة</div>
            <div class="pfield"><label>اسم الشركة أو المبنى</label><div class="box in">برج الجميح</div></div>
            <div class="pfield"><label>الدور / المكتب</label><div class="box in">الدور 4، مكتب 12</div></div>
            <button class="btn" data-go="date">تأكيد العنوان</button></div></div>`,
    }),

    date: () => {
      // December 2026 starts on Tuesday. Grid runs Sunday (right) to Saturday (left).
      const first = 2; const days = 31; const out = [];
      for (let i = 0; i < first; i++) out.push('<div class="d off"></div>');
      const wk = d => { const s = st.start; return d >= s && d <= s + 4; };
      for (let d = 1; d <= days; d++) {
        const dow = (first + d - 1) % 7; // 0 = Sunday
        const work = dow <= 4, future = d >= 13;
        const cls = wk(d) ? `pick${d === st.start ? ' first' : ''}${d === st.start + 4 ? ' last' : ''}` : (!work || !future ? 'off' : '');
        out.push(`<button class="d ${cls}" ${work && future && dow === 0 ? `data-act="start" data-d="${d}"` : work && future ? `data-act="startW" data-d="${d}"` : ''}>${N(d)}</button>`);
      }
      return {
        cls: 'auth dt',
        html: `${nav()}${prog(2, 2 / 3)}
          <div class="pad hd"><h1 class="h1">متى تبغى تبدأ؟</h1><p class="sub">الاشتراك يحسب أيام الدوام بس (الأحد – الخميس)</p></div>
          <div class="cal"><div class="mh">${I('chevR')}<b>ديسمبر ${N(2026)}</b>${I('chevL')}</div>
            <div class="g">${['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'].map(w => `<div class="wd">${w}</div>`).join('')}${out.join('')}</div></div>
          <div class="pad"><div class="dnote">${I('cal')}<div><b>أول توصيل: الأحد ${N(st.start)} ديسمبر</b><span>بين 10 و12 الظهر، وينتهي الخميس ${N(st.start + 4)} ديسمبر</span></div></div></div>
          <div class="pad abtn bt"><button class="btn" data-go="summary">متابعة ${I('fwd')}</button></div>`,
      };
    },

    summary: () => ({
      cls: 'auth sm-scr',
      html: `${nav()}${prog(2)}
        <div class="pad hd"><h1 class="h1">راجع طلبك</h1>
          <div class="list ic">
            <div class="li"><span class="ic">${I('box')}</span><span class="k">الباقة</span><span class="v">${st.period === 'monthly' ? 'شهري' : 'أسبوعي'}، ${st.meals === 1 ? 'وجبة باليوم' : 'وجبتين باليوم'}</span></div>
            <div class="li"><span class="ic">${I('cal')}</span><span class="k">البداية</span><span class="v">الأحد ${N(st.start)} ديسمبر</span></div>
            <div class="li"><span class="ic">${I('pin')}</span><span class="k">التوصيل</span><span class="v">برج الجميح، الدور 4</span></div>
            <div class="li"><span class="ic">${I('clock')}</span><span class="k">الوقت</span><span class="v">${N('10 – 12')} الظهر</span></div></div>
          <div class="anote">${I('allergy')}<div>عندك حساسية؟ بعد الدفع مباشرة تحددها، ونبدّل أي وجبة فيها قبل أول توصيل.</div></div>
          <b class="ph-h">طريقة الدفع</b>
          ${[['apple', 'Apple Pay', '<img class="plogo pimg" src="pay/apple.svg" alt="Apple Pay" width="52" height="34">'], ['mada', 'مدى', '<img class="plogo pimg" src="pay/mada.svg" alt="mada" width="52" height="34">'], ['card', 'بطاقة ائتمانية', '<span class="plogo mc"><span><i></i><i></i></span></span><span class="plogo visa">VISA</span>']]
            .map(([k, l, lg]) => `<button class="pay ${st.payBy === k ? 'on' : ''}" data-act="pay" data-k="${k}"><span class="radio"></span>${l}<span class="logos">${lg}</span></button>`).join('')}</div>
        <div class="pad abtn bt"><button class="btn" data-act="payNow">ادفع ${N(PRICE[st.period][st.meals])} ريال (شامل الضريبة)</button></div>`,
    }),

    success: () => ({
      cls: 'succ',
      html: `<div class="okmark"><i></i><div>${I('check')}</div></div>
        <div class="pad center ttl"><h1 class="h1">تم اشتراكك بنجاح</h1><p class="sub">أول طلب يوصلك الأحد ${N(st.start)} ديسمبر بين 10 و12 الظهر</p></div>
        <div class="pad"><div class="mealcard"><div class="pic"><img src="plate-dark.webp" alt=""></div><div class="b"><div class="lb">أول وجبة لك يوم الأحد</div><div class="nm">دجاج مشوي بالليمون مع أرز بسمتي</div><div class="meta">${kcal(520)}<span class="kcal">${I('clock')}${N('10 – 12')} الظهر</span></div></div></div>
          <button class="btn s1" data-go="allergies">متابعة ${I('fwd')}</button><button class="btn ghost s2" data-act="enterApp" data-to="menu">عرض منيو الأسبوع</button></div>`,
      mount: () => { stack.length = 0; },
    }),

    allergies: () => ({
      cls: 'alg',
      html: `<div class="nav"><button class="cbtn" data-back aria-label="رجوع">${I('back')}</button><button class="skipl" data-go="notifAsk">تخطي</button></div>
        <div class="pad"><h1 class="h1">عندك حساسية من أي أكل؟</h1><p class="sub">اختر اللي عندك، وأي وجبة فيها هالمكونات نبدّلها لك تلقائياً.</p>
          <div class="chips rows">${[[0, 1], [2, 3], [4, 5, 6], [7, 8]].map(r => `<div class="cr">${r.map(k => ALLERGIES[k]).map(a => `<button class="chip ${st.allergies.has(a) ? 'on' : ''}" data-act="allergy" data-a="${a}">${st.allergies.has(a) ? I('check') : ''}${a}</button>`).join('')}</div>`).join('')}</div>
          <div class="icard"><span class="ic">${I('swap')}</span><div><b>نبدّل الوجبة تلقائياً</b><span>وتطلع عليها شارة "تم الاستبدال" في المنيو. تقدر تعدّلها أي وقت من حسابي.</span></div></div></div>
        <div class="pad abtn b2"><button class="btn" data-go="notifAsk">حفظ ${st.allergies.size ? `(${N(st.allergies.size)})` : ''}</button><button class="btn ghost" data-go="notifAsk">ما عندي حساسية</button></div>`,
    }),

    notifAsk: () => ({
      cls: 'nask',
      html: `<div class="blob"></div><div class="bellbig">${I('bell')}</div>
        <div class="npv n1"><div class="ic">${I('bike')}</div><div class="grow"><b>طلبك في الطريق</b><span>يوصلك خلال 15 دقيقة</span></div><em>الآن</em></div>
        <div class="npv n2"><div class="ic">${I('bell')}</div><div class="grow"><b>تذكير التجديد</b><span>اشتراكك ينتهي بعد يومين</span></div><em>أمس</em></div>
        <div class="pad center ttl"><h1 class="h1">خلّك على علم بطلبك</h1><p class="sub">نرسل لك بس الأشياء المهمة: وصول طلبك، التجديد، وتأكيد الإيقاف.</p></div>
        <div class="pad abtn b2"><button class="btn" data-act="enterApp" data-to="home" data-n="1">فعّل الإشعارات</button><button class="btn ghost" data-act="enterApp" data-to="home">لاحقاً</button></div>`,
    }),

    /* ----- inside the app ----- */
    home: () => {
      const m = MEALS.chicken;
      return {
        tab: 'home', cls: 'home',
        html: `<div class="topbar"><button class="cbtn loc" data-go="addresses" aria-label="العنوان">${I('pin')}</button><button class="addr" data-go="addresses"><span class="t">التوصيل إلى</span><b>المكتب<i></i><span>برج الأمير، جدة</span>${I('chevD')}</b></button><button class="cbtn ${st.readAll ? '' : 'bell'}" data-go="notifs" aria-label="الإشعارات">${I('bell')}</button></div>
          <div class="greet"><div class="t">صباح الخير، ${firstName()}</div><h1 class="h1">طلبك اليوم في الطريق</h1></div>
          <div class="today"><div class="pic"><span class="pl1">اليوم، الأحد ${N(13)} ديسمبر</span><span class="pl2">${I('clock')}يوصل ${N('12:30')}</span><img src="${m.img}" alt=""></div>
            <div class="b"><h4>${m.name}</h4>${kcal(m.kcal)}<hr>${statusBar(true)}<button class="btn line sm" data-go="track">${I('bike')}تتبّع طلبك</button></div></div>
          <div class="hsec"><span class="h">باقي الأسبوع</span><span class="deadline">${I('clock')}آخر موعد لتبديل وجبة بكرة: اليوم ${N(8)} م</span></div>
          <div class="hscroll hm">${WEEK.slice(1).map(w => { const mm = mealOf(w.d); return `<button class="hmeal" data-act="openMeal" data-d="${w.d}"><span class="th"><img src="${mm.thumb || mm.img}" alt=""></span><div class="grow"><div class="day">${w.n}${st.paused.has(w.d) ? ' · موقوف' : ''}</div><div class="nm">${mm.short}</div></div></button>`; }).join('')}<button class="hmeal all" data-tab="menu">${I('fwd')}المنيو كامل</button></div>`,
      };
    },

    menu: () => {
      if (st.menuTab === 'next') return {
        tab: 'menu', cls: 'menu mnx',
        html: menuHead(20, 24) + `<div class="days">${WEEK.map(w => `<div class="nx"><small>${w.s}</small><b>${N(w.d + 7)}</b><i></i></div>`).join('')}</div>
          <div class="nxe"><div class="art">${ILL_NEXT}</div><h2>منيو الأسبوع الجاي يجهز</h2><p>ينزل يوم الخميس الساعة ${N(10)} الصبح، ونرسل لك إشعار أول ما يجهز.</p>
            <button class="btn line" data-act="menuTab" data-t="now">شوف منيو هالأسبوع</button></div>`,
      };
      const d = st.menuDay, m = mealOf(d), w = dayOf(d), paused = st.paused.has(d);
      const alts = Object.keys(MEALS).filter(k => k !== st.week[d] && k !== 'rice').slice(0, 2);
      return {
        tab: 'menu', cls: 'menu',
        html: menuHead(13, 17) + `<div class="days">${WEEK.map(x => `<button class="${x.d === 13 ? 'past' : ''} ${x.d === d ? 'on' : ''}" data-act="menuDay" data-d="${x.d}"><small>${x.s}</small><b>${N(x.d)}</b>${x.d === 13 ? I('bike') : st.paused.has(x.d) ? I('pause') : '<i></i>'}</button>`).join('')}</div>
          <div class="hsec mt"><span class="h">وجبتك يوم ${w.n}</span>${d === 13 ? '<span class="deadline">في الطريق لك</span>' : `<span class="deadline">${I('clock')}آخر موعد للتبديل: ${d === 14 ? 'اليوم' : 'قبلها بيوم'} ${N(8)} م</span>`}</div>
          ${paused ? `<div class="pad"><div class="note gray" style="margin-top:14px">${I('pause')}<div><b style="color:var(--ink)">أوقفت هذا اليوم</b><br>ما راح نوصّل شي، وانضاف يوم لآخر اشتراكك. تقدر ترجعه من اشتراكي.</div></div></div>` : `
          <div class="mpick" data-soft data-act="openMeal" data-d="${d}" role="button" tabindex="0"><div class="pic"><span class="pill">${I('check')}مختارة</span>${st.swapped.has(d) ? `<span class="pill swp">${I('swap')}تم الاستبدال</span>` : ''}<img src="${m.img}" alt=""></div>
            <div class="b"><h4>${m.name}</h4><div class="macros"><span>${I('flame')}<b>${N(m.kcal)}</b> سعرة</span><span><b>${N(m.pro)}غ</b> بروتين</span><span><b>${N(m.carb)}غ</b> كارب</span><span><b>${N(m.fat)}غ</b> دهون</span></div></div></div>
          ${d === 13 ? '' : `<div class="hsec mt2"><span class="h">تقدر تبدّلها بـ</span><span class="deadline">${I('allergy')}مفلترة حسب حساسيتك</span></div>
          <div class="pad alts">${alts.map(k => `<div class="alt"><span class="th"><img src="${MEALS[k].thumb || MEALS[k].img}" alt=""></span><div class="grow"><div class="nm">${MEALS[k].alt || MEALS[k].name}</div><div class="kc">${N(MEALS[k].kcal)} سعرة</div></div><button class="swb" data-act="swapTo" data-d="${d}" data-k="${k}">${I('swap')}بدّل</button></div>`).join('')}</div>`}`}`,
      };
    },

    meal: () => {
      const d = st.mealDay, m = mealOf(d), w = dayOf(d);
      return {
        cls: 'meal',
        html: `<div class="mhero"><div class="nav navx"><button class="cbtn" data-back aria-label="رجوع">${I('back')}</button><button class="cbtn fav ${st.fav.has(st.week[d]) ? 'on' : ''}" data-act="fav" aria-label="مفضلة">${I('heart')}</button></div><img src="${m.img}" alt="${m.name}"></div>
          <div class="mbody"><div class="row mtop"><div class="dtile"><small>${w.n}</small><b>${N(d)}</b><span>ديسمبر</span></div><div class="grow"><h1 class="h1">${m.name}</h1><div class="t">وجبتك يوم ${w.n}</div></div></div>
            <div class="mac4"><div><small>${I('flame')}سعرة</small><b>${N(m.kcal)}</b></div><div><small><i style="background:#d2462a"></i>بروتين</small><b>${N(m.pro)}غ</b></div><div><small><i style="background:#c28a14"></i>كارب</small><b>${N(m.carb)}غ</b></div><div><small><i style="background:#1f7a4b"></i>دهون</small><b>${N(m.fat)}غ</b></div></div>
            <b class="ingh">المكونات</b><div class="ing">${m.ing.map(x => `<span>${x}</span>`).join('')}</div>
            <div class="gnote">${I('ok')}<div><b>مناسبة لك: خالية من الحليب والمأكولات البحرية</b><span>تحتوي على الجلوتين، ومطابقة لتفضيلاتك المحفوظة</span></div></div>
            ${d === 13 ? `<button class="btn line ob" data-go="track">${I('bike')}تتبّع طلبك</button>` : `<button class="btn line ob" data-act="swapSheet">${I('swap')}بدّل الوجبة</button><div class="dl">آخر موعد للتبديل: ${d === 14 ? 'اليوم' : 'قبلها بيوم'} الساعة ${N(8)} مساءً</div>`}</div>`,
      };
    },

    track: () => ({
      cls: 'trk',
      html: `<div class="nav cnav"><button class="cbtn" data-back aria-label="رجوع">${I('back')}</button><h3>تتبّع الطلب</h3><span class="navgap"></span></div>
        <div class="tmap"><svg class="route" viewBox="0 0 342 266"><defs><mask id="rtm" maskUnits="userSpaceOnUse"><path class="rm" d="M171 129 V 48 H 255" stroke="#fff" stroke-width="10" fill="none"/></mask></defs><path class="rt" d="M171 129 V 48 H 255" mask="url(#rtm)"/></svg>
          <div class="kitchen">${I('meal')}</div><div class="dest"><span>مكتبك</span><div class="pin">${I('pin')}</div></div><div class="bike" data-bike>${I('bike')}</div></div>
        <div class="tcard"><div class="eta"><div><div class="t">يوصل خلال</div><div class="big"><span data-eta>${N(st.eta)}</span> دقيقة</div></div><div class="l"><div class="t2">الوقت المتوقع</div><b>${N('12:30')}</b></div></div>
          ${statusBar(false)}<hr>
          <div class="orow">${I('box')}<b>دجاج مشوي بالليمون</b><i></i><span>${N('#48213')}</span><button data-act="orderDetails">تفاصيل الطلب${I('chevL')}</button></div></div>
        <div class="tcard cour"><div class="crow"><div class="av">${I('user')}</div><div class="grow"><b>سالم</b><div class="rt2"><svg class="i star" viewBox="0 0 24 24"><path d="${P.star}"/></svg>مندوب بقشة<i></i>${N(4.9)}</div></div><button class="act" data-act="chatC" aria-label="محادثة">${I('chat')}</button><button class="act" data-act="call" aria-label="اتصال">${I('phone')}</button></div><hr>
          <div class="nrow">${I('note')}<div class="grow"><div class="t2">ملاحظة للمندوب</div><b>سلّمها للاستقبال في الدور ${N(7)}</b></div><button class="ed" data-act="toast" data-t="هنا تعدّل ملاحظتك للمندوب">تعديل</button></div></div>`,
      mount: el => {
        const b = el.querySelector('[data-bike]'), path = el.querySelector('.route .rt'), mk = el.querySelector('.route .rm');
        const len = path.getTotalLength(); let t = 0;
        const place = () => { const p = path.getPointAtLength(len * t); b.style.transform = `translate(${p.x - 21}px, ${p.y - 21}px)`; mk.setAttribute('stroke-dasharray', `0 ${len * t} 9999`); };
        // the bike rides along the route to the office; when it gets there the order arrives
        const t0 = performance.now(), dur = 16000;
        const step = now => {
          if (!el.isConnected) return;
          t = Math.min(1, (now - t0) / dur); place();
          if (t < 1) requestAnimationFrame(step);
          else if (curId === 'track') { b.classList.add('here'); ACT.arrived(); }
        };
        requestAnimationFrame(step);
        const tick = () => { if (!el.isConnected || st.eta <= 1) return; st.eta = Math.max(1, st.eta - 3); const e = el.querySelector('[data-eta]'); if (e) e.innerHTML = N(st.eta); later(tick, 4000); };
        later(tick, 4000);
      },
    }),

    rate: () => ({
      cls: 'rate',
      html: `<div class="nav"><span class="navgap"></span><button class="cbtn" data-act="enterApp" data-to="home" aria-label="إغلاق">${I('close')}</button></div>
        <div class="center pad"><div class="rph"><img src="plate-chicken.webp" alt=""></div><div class="rnm">${MEALS.chicken.name}</div><div class="rtm">وصلت اليوم الساعة ${N('12:28')}</div>
          <h2 class="rq">وش رأيك في وجبة اليوم؟</h2>
          <div class="stars">${[5, 4, 3, 2, 1].map(n => `<button class="${n <= st.rate ? 'on' : ''}" data-act="star" data-n="${n}" aria-label="${n}">${I('star')}</button>`).join('')}</div>
          <div class="rword" data-word>${['', 'ما عجبتني', 'مقبولة', 'كويسة', 'حلوة!', 'رهيبة!'][st.rate]}</div></div>
        <div class="pad"><b class="rlk">وش عجبك أكثر؟</b>
          <div class="chips">${['وصلت حارة', 'الكمية مناسبة', 'الطعم', 'الوقت', 'قليلة الدهون', 'التغليف'].map(c => `<button class="chip ${st.likes.has(c) ? 'on' : ''}" data-act="like" data-c="${c}">${st.likes.has(c) ? I('check') : ''}${c}</button>`).join('')}</div>
          <div class="ta">ملاحظة للمطبخ (اختياري)</div>
          <button class="rrep" data-act="repeat"><span class="check ${st.repeat ? 'on' : ''}">${I('check')}</span><div><b>أبغاها تتكرر في منيوي</b><span>نزيد ظهور الوجبات اللي تحبها</span></div></button>
          <button class="btn rsend" data-go="thanks">أرسل التقييم</button></div>`,
    }),

    thanks: () => ({
      cls: 'onb thx',
      html: `<div class="art">${ill('bowl')}</div>
        <div class="txt"><h1 class="h1">شكراً على تقييمك!</h1><p class="sub">رأيك يوصل للمطبخ مباشرة، ونستخدمه نحسّن منيو الأسبوع الجاي.</p></div>
        <div class="tcard2"><span class="sq">${I('star')}</span><div><b>قيّمت ${N(4)} وجبات هالشهر</b><span>وجبة الدجاج بتظهر لك أكثر في الأسابيع الجاية</span></div></div>
        <div class="acts"><button class="btn" data-act="enterApp" data-to="home">رجوع للرئيسية</button><button class="btn ghost red-l" data-act="enterApp" data-to="menu">شوف منيو الأسبوع</button></div>`,
    }),

    sub: () => {
      const endDay = 31 + st.paused.size;
      const end = endDay <= 31 ? `${N(endDay)} ديسمبر` : `${N(endDay - 31 + (endDay > 31 ? 2 : 0))} يناير`;
      const rows = [[null, null, 1, 2, 3], [6, 7, 8, 9, 10], [13, 14, 15, 16, 17], [20, 21, 22, 23, 24], [27, 28, 29, 30, 31]];
      return {
        tab: 'sub', cls: 'subs',
        html: `<div class="nav snav"><h1 class="h1">اشتراكي</h1><button class="cbtn" data-go="renew" aria-label="الإعدادات">${I('gear')}</button></div>
          <div class="subcard"><div class="r1"><span>${planName()}<i></i>${mealsTxt(st.meals)}</span><span class="pill"><i></i>فعّال</span></div>
            <div class="big">باقي ${N(15)} وجبة</div><div class="bar"><i></i></div>
            <div class="r3"><span>${N(5)} من ${N(20)} وصلت</span><span>ينتهي ${end}</span></div></div>
          <div class="scal"><div class="sh"><b>ديسمبر ${N(2026)}</b><div class="arr"><span class="dis">${I('back')}</span><span>${I('fwd')}</span></div></div>
            <div class="g">${['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس'].map(w => `<div class="wd">${w}</div>`).join('')}
            ${rows.flat().map(d => d == null ? '<div></div>' : d < 6 ? `<div class="d e">${N(d)}</div>` : d < 13 ? `<div class="d got">${N(d)}${I('check')}</div>` : d === 13 ? `<div class="d tdy">${N(d)}</div>` : `<button class="d ${st.paused.has(d) ? 'paused' : ''}" data-act="pauseDay" data-d="${d}">${N(d)}${st.paused.has(d) ? I('pause') : ''}</button>`).join('')}</div>
            <div class="legend"><span><i class="l1"></i>وصلت</span><span><i class="l2"></i>اليوم</span><span><i class="l3"></i>موقوف</span><span><i class="l4"></i>قادم</span></div></div>
          <div class="pad"><div class="hint">${I('info')}اضغط على أي يوم قادم عشان توقفه</div>
            <div class="sbtns"><button data-go="renew">${I('swap')}تجديد وترقية</button><button data-go="invoices">${I('receipt')}الفواتير</button></div></div>`,
      };
    },

    renew: () => {
      const p = st.period, m = st.meals, price = PRICE[p][m];
      return {
        cls: 'rnw',
        html: `${nav('التجديد والترقية')}
        <div class="pad"><div class="cur"><span class="sq">${I('box')}</span><div class="grow"><b>باقتك الحالية: شهري، وجبة واحدة</b><span>تنتهي ${N(31)} ديسمبر، والجديدة تبدأ بعدها مباشرة</span></div></div>
          <div class="hrow"><h4>مدة الاشتراك</h4><span class="sv">الشهري يوفّر ${N('11%')}</span></div>
          <div class="seg wide"><button class="${p === 'monthly' ? 'on' : ''}" data-act="setPeriod" data-p="monthly">شهري</button><button class="${p === 'weekly' ? 'on' : ''}" data-act="setPeriod" data-p="weekly">أسبوعي</button></div>
          <h4 class="h4">كم وجبة باليوم؟</h4>
          ${[1, 2].map(k => `<button class="pcard ${m === k ? 'on' : ''}" data-act="meals" data-m="${k}"><span class="radio"></span><div class="grow"><h5>${mealsTxt(k)}${k === 2 ? `<span class="up">${I('upc')}ترقية</span>` : ''}</h5><div class="ds">${N(COUNT[p][k])} وجبة بسعر ${N(PER[p][k])} ريال للوجبة</div></div><div class="amt">${SAR(PRICE[p][k])}</div></button>`).join('')}
          <div class="arow"><div class="grow"><b>تجديد تلقائي</b><span>نجدد قبل النهاية بيومين، وتقدر تلغيه أي وقت</span></div><button class="sw on" data-act="toggleSw" aria-label="تجديد تلقائي"></button></div>
          <div class="prow">${APAY}<b class="grow">Apple Pay</b><button class="link" data-go="payments">تغيير</button></div></div>
        <div class="foot rf"><div class="tot"><div class="grow"><b>الإجمالي</b><span>${N(COUNT[p][m])} وجبة<i></i>شامل الضريبة</span></div><div class="l"><b>${N(price)} ريال</b>${p === 'monthly' ? `<span class="g">توفّر ${N(m === 1 ? 100 : 160)} ريال عن الأسبوعي</span>` : ''}</div></div>
          <button class="btn" data-act="renewNow">جدّد بـ ${N(price)} ريال</button></div>`,
      };
    },

    invoices: () => {
      const f = st.invF || 'all';
      const G = [['ديسمبر 2026', [['باقة شهرية', 'وجبة واحدة', '6 ديسمبر', 800, 1]]], ['أكتوبر – نوفمبر 2026', [['باقة شهرية', 'وجبة واحدة', '6 نوفمبر', 800, 1], ['باقة أسبوعية', 'وجبتين', '23 أكتوبر', 400, 1], ['باقة أسبوعية', 'وجبة واحدة', '12 أكتوبر', 225, 0]]]];
      return {
        cls: 'invs',
        html: `${nav('الفواتير')}
        <div class="pad"><div class="ist"><div><small>مدفوع هالسنة</small><b>${SAR('2,000')}</b></div><div class="l"><small>عدد الفواتير</small><b>${N(4)}</b></div></div>
          <div class="chips">${[['all', 'الكل'], ['paid', 'مدفوعة'], ['ref', 'مسترجعة']].map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="invF" data-f="${k}">${t}</button>`).join('')}</div>
          ${G.map(([h, rows]) => { rows = rows.filter(r => f === 'all' || (f === 'paid') === !!r[4]); return rows.length ? `<div class="mh">${h.replace(/\d+/g, x => N(x))}</div><div class="ig">${rows.map(([a, b, c, amt, ok]) => `<button class="irow" data-act="invoice"><div class="grow"><b>${a}<i></i>${b}</b><span>${c.replace(/\d+/g, x => N(x))}</span></div><div class="end"><b>${SAR(amt)}</b><em class="${ok ? 'ok' : 'rf'}">${ok ? 'مدفوعة' : 'مسترجعة'}</em></div>${I('receipt')}</button>`).join('')}</div>` : ''; }).join('')}
          <p class="vat">كل الأسعار شاملة ضريبة القيمة المضافة ${N('15%')}</p><p class="vat v2">يفيدك لو تبي تقدّمها لجهة عملك</p></div>
        <div class="foot ifoot"><button class="btn line" data-act="download">${I('receipt')}حمّل كشف الفواتير PDF</button></div>`,
      };
    },

    account: () => ({
      tab: 'account', cls: 'acct',
      html: `<h1 class="h1 at">حسابي</h1>
        <div class="pcard2"><div class="prow"><div class="avatar">${firstName()[0]}</div><div class="grow"><b>${st.name || 'أحمد العتيبي'}</b><div class="ph"><span class="num">055 012 3456</span></div></div><button class="edp" data-act="editProfile">${I('edit')}تعديل</button></div><hr>
          <button class="plrow" data-tab="sub"><span class="sq">${I('box')}</span><div class="grow"><div class="l1">${planName()}<i></i>${st.meals === 1 ? 'وجبة باليوم' : 'وجبتين باليوم'}</div><div class="l2">باقي ${N(15)} وجبة<i></i>ينتهي ${N(31)} ديسمبر</div></div><span class="mg">إدارة${I('chevL')}</span></button></div>
        <div class="tiles"><button class="tile" data-go="addresses"><div class="ic">${I('pin')}</div><b>العناوين</b><span>المكتب</span></button><button class="tile" data-go="payments"><div class="ic">${I('card')}</div><b>طرق الدفع</b><span>Apple Pay</span></button><button class="tile" data-go="prefs"><div class="ic">${I('allergy')}</div><b>الحساسية</b><span>${N(st.prefAlg.size)} محددة</span></button></div>
        <div class="invite"><div class="ic">${I('gift')}</div><div class="grow"><b>ادعُ زميلك ولك وجبة مجانية</b><span>على كل زميل يشترك برمزك</span></div><button class="shr" data-act="share">شارك</button></div>
        <div class="menu-l"><button data-go="notifSettings"><span class="ico">${I('bell')}</span>الإشعارات<span class="end">مفعّلة${I('chevL')}</span></button><button data-go="support"><span class="ico">${I('chat')}</span>الدعم والمساعدة<span class="end">${I('chevL')}</span></button><button data-act="about"><span class="ico">${I('info')}</span>عن بقشة<span class="end">${I('chevL')}</span></button></div>
        <button class="lgo" data-act="logout">${I('logout')}تسجيل الخروج</button><div class="ver">الإصدار ${N('1.0.0')}</div>`,
    }),

    addresses: () => ({
      cls: 'adrs',
      html: `${nav('العناوين')}
        <div class="pad"><div class="ac def"><div class="map"><span class="pin">${I('pin')}</span></div>
            <div class="r"><b>المكتب</b><em>الافتراضي</em><button class="ed" data-act="toast" data-t="هنا تعدّل العنوان على الخريطة">تعديل</button></div>
            <p>برج الأمير، شارع التحلية، جدة</p><span class="nt">${I('box')}التسليم للاستقبال في الدور ${N(7)}</span></div>
          <div class="ac"><div class="row" style="gap:12px;align-items:flex-start"><span class="sq">${I('house')}</span><div class="grow"><div class="r"><b>البيت</b><button class="ed g" data-act="toast" data-t="هنا تعدّل العنوان على الخريطة">تعديل</button></div><p>حي الروضة، شارع الأمير سلطان، جدة</p><button class="mk" data-act="toast" data-t="صار البيت عنوانك الافتراضي من بكرة">اجعله الافتراضي</button></div></div></div>
          <button class="dash" data-act="toast" data-t="هنا تختار عنوانك الجديد على الخريطة"><span class="pl">${I('plus')}</span>إضافة عنوان جديد</button>
          <div class="adn">${I('clock')}<div><b>تغيير العنوان يطبّق من توصيل بكرة</b><span>إذا غيّرته قبل الساعة ${N(8)} مساءً. نوصّل داخل جدة بس حالياً.</span></div></div></div>`,
    }),

    prefs: () => ({
      cls: 'prf',
      html: `${nav('الحساسية والتفضيلات')}
        <div class="pad"><h2 class="pt">عندك حساسية من شي؟</h2><p class="ps">نستبعد أي وجبة فيها هالمكونات ونبدّلها لك تلقائياً</p>
          <div class="chips">${PREF_ALG.map(a => `<button class="chip ${st.prefAlg.has(a) ? 'on' : ''}" data-act="prefAlg" data-a="${a}">${st.prefAlg.has(a) ? I('check') : ''}${a}</button>`).join('')}</div>
          <div class="gn">${I('ok')}استبعدنا ${N(st.prefAlg.size ? st.prefAlg.size + 1 : 0)} وجبات من منيو هالأسبوع وبدّلناها لك</div>
          <h4 class="h4">نوع الأكل</h4>
          <div class="diet">${[['meal', 'عادي', 'متوازن'], ['flame', 'قليل الكارب', 'بروتين أعلى'], ['leaf', 'نباتي', 'بدون لحوم']].map(([ic, a, b]) => `<button class="${st.diet === a ? 'on' : ''}" data-act="diet" data-v="${a}"><span class="ci">${I(ic)}</span><b>${a}</b><span>${b}</span></button>`).join('')}</div>
          <div class="hrow"><h4>ملاحظة للمطبخ</h4><span>اختياري</span></div>
          <div class="kta">بدون بصل لو سمحتوا<span>${N('18/120')}</span></div></div>
        <div class="foot pf"><button class="btn" data-act="savePrefs">حفظ التفضيلات</button></div>`,
    }),

    payments: () => ({
      cls: 'pays',
      html: `${nav('طرق الدفع')}
        <div class="pad"><div class="lb">الافتراضية</div>
          <div class="apc"><div class="r">${APAY}<span class="dfl">${I('ok')}الافتراضية</span></div><b>Apple Pay</b><span>نخصم منها التجديد التلقائي يوم ${N(29)} ديسمبر</span></div>
          <div class="lb">طرق ثانية</div>
          <div class="pg">${[[MADA, 'مدى', '4417', '03/27'], [VISA, 'فيزا', '0921', '08/28']].map(([logo, n, last, exp]) => `<div class="pr">${logo}<div class="grow"><b>${n}</b><span><bdi class="num">•••• ${last}</bdi><i></i>تنتهي ${N(exp)}</span></div><button class="mk" data-act="toast" data-t="صارت ${n} طريقة الدفع الافتراضية">اجعلها الافتراضية${I('chevL')}</button></div>`).join('')}</div>
          <button class="dash" data-act="toast" data-t="هنا تنضاف البطاقة عن طريق بوابة الدفع"><span class="pl">${I('plus')}</span>إضافة بطاقة</button>
          <div class="sec">${I('ok')}بياناتك مشفّرة عند بوابة الدفع، وما نحفظ رقم البطاقة</div></div>`,
    }),

    notifSettings: () => {
      const ch = st.nch || (st.nch = new Set(['إشعار', 'واتساب']));
      const row = (k, a, b, extra = '') => `<div class="nr"><div class="grow"><b>${a}</b><span>${b}</span></div>${k ? `<button class="sw ${st.notif[k] ? 'on' : ''}" data-act="notif" data-k="${k}" aria-label="${a}"></button>` : extra}</div>`;
      const val = (t, msg) => `<button class="val" data-act="toast" data-t="${msg}"><span>${t}</span>${I('chevL')}</button>`;
      return {
        cls: 'nset',
        html: `${nav('الإشعارات')}
        <div class="pad"><div class="lb">الطلب والتوصيل</div>
          <div class="ng">${row('order', 'طلبك في الطريق', 'لما يطلع المندوب ولما يوصل')}<div class="chips nch">${['إشعار', 'واتساب', 'رسالة SMS'].map(c => `<button class="chip ${ch.has(c) ? 'on' : ''}" data-act="nch" data-c="${c}">${ch.has(c) ? I('check') : ''}${c}</button>`).join('')}</div></div>
          <div class="lb">الاشتراك والمنيو</div>
          <div class="ng">${row('', 'تذكير اختيار الوجبات', 'قبل ما يقفل التبديل', val(`الخميس ${N(6)} م`, 'هنا تختار وقت التذكير'))}${row('renew', 'تذكير التجديد', 'قبل نهاية اشتراكك بثلاثة أيام')}</div>
          <div class="lb">عام</div>
          <div class="ng">${row('promo', 'العروض والجديد', 'أطباق جديدة وعروض خاصة')}${row('', 'أوقات الهدوء', 'ما نرسل شي فيها إلا التوصيل', val(`${N(10)} م – ${N(7)} ص`, 'هنا تختار أوقات الهدوء'))}</div></div>`,
      };
    },

    support: () => ({
      cls: 'sup',
      html: `${nav('الدعم والمساعدة')}
        <div class="pad"><div class="oc"><div class="r"><span class="th"><img src="plate-chicken.webp" alt=""></span><div class="grow"><b>مشكلة في طلب اليوم؟</b><span>دجاج مشوي بالليمون<i></i>${N('#48213')}</span></div></div>
            <div class="chips">${['تأخر', 'وصلني غلط', 'ناقص شي'].map(c => `<button class="chip" data-act="toast" data-t="وصلنا بلاغك، بنرد عليك خلال دقائق">${c}</button>`).join('')}</div></div>
          <div class="cc"><button class="ch" data-act="chatC"><span class="ci">${I('chat')}</span><div class="grow"><b>كلّمنا شات</b><span><i></i>متاحين الحين</span></div></button><button class="cl" data-act="call"><span class="ci">${I('phone')}</span><div class="grow"><b>اتصل فينا</b><span>من ${N(8)} ص لين ${N(8)} م</span></div></button></div>
          <h4 class="h4">أسئلة شائعة</h4>
          <div class="srch">${I('search')}<span>ابحث في الأسئلة…</span></div>
          <div class="fq">${[['متى آخر وقت أبدّل فيه وجبتي؟', 'لين الساعة 8 مساءً من اليوم اللي قبل التوصيل.'], ['كيف أوقف يوم أو أكثر؟', 'من اشتراكي اضغط على أي يوم قادم واختر إيقاف، وينضاف اليوم لآخر اشتراكك.'], ['وش يصير لو ما كنت موجود؟', 'المندوب يسلّمها للاستقبال حسب ملاحظتك، أو يتصل عليك قبل.'], ['هل التوصيل عليه رسوم؟', 'لا، التوصيل مجاني ومحسوب في سعر الباقة.'], ['كيف أغيّر باقتي أو ألغيها؟', 'من اشتراكي ثم تجديد وترقية، وتقدر تلغي التجديد التلقائي أي وقت.']]
            .map(([q, a], i) => `<div class="faq ${i === 0 ? 'open' : ''}"><button data-act="faq">${q}${I('chevD')}</button><div class="fa"><p>${a.replace(/\d+/g, x => N(x))}</p></div></div>`).join('')}</div></div>`,
    }),

    notifs: () => {
      const f = st.ntfF || 'all';
      const L = [['اليوم', [['o', 'bike', 'g', 'طلبك في الطريق', `سالم بالطريق، يوصلك الساعة ${N('12:30')}`, `قبل ${N(5)} د`, 1, ['تتبّع', 'track']], ['s', 'swap', '', 'تم تبديل وجبة الاثنين', 'صارت: دجاج مشوي بالليمون', `${N('10:20')} ص`, 1], ['s', 'pause', 'n', `أوقفنا يوم الثلاثاء ${N(15)}`, `صار اشتراكك ينتهي ${N(3)} يناير`, `${N('9:05')} ص`, 0]]],
        ['أمس', [['o', 'star', '', 'كيف كانت وجبتك؟', 'قيّمها بثواني وساعدنا نضبط منيوك', `${N('2:15')} م`, 0, ['قيّم الحين', 'rate']], ['s', 'cal', '', 'منيو الأسبوع الجاي جاهز', `اختر وجباتك قبل الخميس ${N(8)} مساءً`, `${N('11:00')} ص`, 0]]]];
      const ok = t => f === 'all' || (f === 'o' && t === 'o') || (f === 's' && t === 's');
      const groups = L.map(([h, r]) => [h, r.filter(x => ok(x[0]))]).filter(g => g[1].length);
      return {
        cls: 'ntfs',
        html: `${nav('الإشعارات', `<button class="ra" data-act="readAll">قراءة الكل</button>`)}
        <div class="pad"><div class="chips">${[['all', 'الكل'], ['o', 'الطلبات'], ['s', 'الاشتراك'], ['p', 'العروض']].map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="ntfF" data-f="${k}">${t}</button>`).join('')}</div>
          ${groups.length ? groups.map(([h, rows]) => `<div class="lb">${h}</div><div class="ng">${rows.map(([, ic, c, a, b, t, nw, btn]) => `<div class="nt"><span class="ci ${c}">${I(ic)}</span><div class="grow"><b>${a}</b><p>${b}</p>${btn ? `<button class="ab" data-go="${btn[1]}">${btn[0]}</button>` : ''}</div><div class="tm"><time>${t}</time>${nw && !st.readAll ? '<i></i>' : ''}</div></div>`).join('')}</div>`).join('') : `<div class="nempty">${I('bell')}<b>ما فيه إشعارات هنا</b><span>أول ما يجيك عرض جديد بنعلمك</span></div>`}</div>`,
      };
    },
  };

  /* screen builders */
  // the first screen shows a hand tapping "Next", so visitors see that the app is live.
  // It only pretends (the screen never changes by itself), and it is gone after the first real touch.
  let touched = false;
  const HAND = '<span class="tapme" aria-hidden="true"><i class="rp"></i><svg class="hand" width="54" height="54" viewBox="0 0 24 24"><path d="M6 14V4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0 2 2 0 0 1 4 1v1a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82z" fill="#fff"/><path d="M22 11v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14V4a2 2 0 0 1 4 0v5.5M10 9.5V9a2 2 0 0 1 4 0v1M14 10a2 2 0 0 1 4 0v1M18 11a2 2 0 0 1 4 0" fill="none" stroke="#231f1c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  function onb(i) {
    const D = [
      ['bowl', 'وجباتك جاهزة، بدون تفكير', 'كل يوم وجبة بيتية قليلة السعرات، والجدول جاهز من عندنا. أنت بس تاكل.'],
      ['building', 'توصلك مكان دوامك', 'من الأحد للخميس بين 10 و12 الظهر. تقدر تتابع طلبك لين يوصل.'],
      ['calendar', 'توقف وتكمل متى ما تبي', 'مسافر أو إجازة؟ أوقف الأيام اللي تبيها، وتنضاف لآخر اشتراكك.'],
    ][i];
    return {
      cls: 'onb',
      html: `<div class="art">${ill(D[0])}</div><div class="dots">${[0, 1, 2].map(k => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="txt"><h1 class="h1">${D[1]}</h1><p class="sub">${D[2]}</p></div>
        <div class="acts${!i && !touched ? ' tap-on' : ''}">${!i && !touched ? HAND : ''}${i < 2 ? `<button class="btn" data-go="onb${i + 2}">التالي ${I('fwd')}</button><button class="btn ghost" data-act="skip">تخطي</button>` : `<button class="btn" data-go="browse">اشترك الآن ${I('fwd')}</button><button class="btn ghost red-l" data-go="login">عندك حساب؟ سجّل دخولك</button>`}</div>`,
      mount: el => swipe(el, dir => { if (dir < 0 && i < 2) go('onb' + (i + 2)); else if (dir > 0 && i > 0) back(); }),
    };
  }
  function phoneScreen(login) {
    return {
      cls: 'auth' + (login ? ' lg' : ''),
      html: `${nav()}${login ? '' : prog(1, 1 / 3)}
        <div class="pad hd"><h1 class="h1">${login ? 'أهلاً من جديد' : 'وش رقم جوالك؟'}</h1><p class="sub">${login ? 'دخّل رقم جوالك ونرسل لك رمز تحقق' : 'بنرسل لك رمز تحقق برسالة نصية'}</p>
          <div class="pfield"><label>رقم الجوال</label><div class="box" data-out>${phoneVal()}</div></div>
          ${login ? `<div class="alt-l">ما عندك حساب؟ <button data-go="plans">اشترك الآن</button></div>` : `<p class="terms">بالمتابعة أنت توافق على الشروط وسياسة الخصوصية</p>`}</div>
        <div class="pad abtn"><button class="btn" data-act="phoneNext" data-login="${login ? 1 : ''}">إرسال الرمز</button></div>${numpad()}`,
      mount: el => { el.dataset.kind = 'phone'; el.dataset.login = login ? '1' : ''; },
    };
  }
  const nameVal = () => `${st.name ? `<span>${st.name}</span>` : '<span class="ph">مثال: أحمد العتيبي</span>'}<span class="caret"></span>`;
  const phoneVal = () => `<span class="cc">+966 ${I('chevD')}</span><i class="dv"></i><span class="pn">${st.phone ? `<span class="num">${fmtPhone(st.phone)}</span>` : '<span class="ph">5X XXX XXXX</span>'}<span class="caret"></span></span>`;
  function otpScreen(login) {
    return {
      cls: 'auth' + (login ? ' lg' : ''),
      html: `${nav()}${login ? '' : prog(1, 2 / 3)}
        <div class="pad hd"><h1 class="h1">أدخل الرمز</h1><p class="sub">أرسلنا رمز من 4 أرقام إلى ${N('0' + fmtPhone(st.phone || '550123456'))}</p>
          <div class="otp" data-out>${otpCells()}</div>
          <div class="resend"><span>إعادة الإرسال بعد <span class="num" data-timer>${login ? '0:32' : '0:45'}</span></span><i></i><button data-back>تعديل الرقم</button></div></div>
        <div class="pad abtn"><button class="btn" data-act="otpGo">${login ? 'دخول' : 'تأكيد'}</button></div>${numpad()}`,
      mount: el => {
        el.dataset.kind = 'otp'; el.dataset.login = login ? '1' : ''; st.otp = '';
        let s = login ? 32 : 45; const tm = () => { s--; const t = el.querySelector('[data-timer]'); if (t && s >= 0) { t.textContent = `0:${String(s).padStart(2, '0')}`; later(tm, 1000); } };
        later(tm, 1000);
        // like an SMS auto-fill: the code types itself in if the visitor waits
        later(() => { const code = '4821'; let k = 0; const typ = () => { if (curId !== el.dataset.id || st.otp.length >= 4) return; st.otp += code[k++]; updOtp(el); if (st.otp.length < 4) later(typ, 160); }; if (!st.otp) typ(); }, 1600);
      },
    };
  }
  const otpCells = () => [0, 1, 2, 3].map(k => `<i class="${st.otp[k] ? 'f' : k === st.otp.length ? 'cur' : ''}">${st.otp[k] || ''}</i>`).join('');
  function updOtp(el) {
    const o = el.querySelector('[data-out]'); o.innerHTML = otpCells();
    if (st.otp.length === 4) {
      o.classList.add('ok');
      later(() => { if (el.dataset.login) { st.loggedIn = true; enterApp('home'); } else go('name'); }, 550);
    }
  }
  const menuHead = (a, b) => `<div class="mhd"><div><h1 class="h1">منيو الأسبوع</h1><div class="t">${N(a)} – ${N(b)} ديسمبر</div></div>
    <div class="seg"><button class="${st.menuTab === 'now' ? 'on' : ''}" data-act="menuTab" data-t="now">هالأسبوع</button><button class="${st.menuTab === 'next' ? 'on' : ''}" data-act="menuTab" data-t="next">الجاي</button></div></div>`;
  function statusBar(anim) {
    const s = [['check', 'استلمنا طلبك', '11:40', 'done'], ['check', 'تم التحضير', '12:05', 'done'], ['bike', 'في الطريق', 'الآن', 'now'], ['box', 'وصل', 'متوقع 12:30', '']];
    return `<div class="status ${anim ? 'mv' : ''}">${s.map(([ic, t, tm, c], k) => `${k ? `<span class="ln ${k < 3 ? 'on' : 'dot'}"></span>` : ''}<div class="st ${c}"><div class="c">${I(ic)}</div><b>${t}</b><small>${N(tm)}</small></div>`).join('')}</div>`;
  }
  function deco(big) {
    const items = big ? [['leaf', 30, 60], ['meal', 330, 210], ['heart', 60, 220], ['sparkle', 300, 70]] : [['leaf', 24, 22], ['sparkle', 300, 110], ['heart', 70, 118]];
    return items.map(([n, x, y]) => `<span class="deco" style="left:${x}px;top:${y}px">${I(n)}</span>`).join('');
  }
  const firstName = () => (st.name.trim().split(' ')[0] || 'أحمد');
  function enterApp(to) { tabs.classList.remove('hide'); reset(to, 'fade'); }
  function swipe(el, cb) {
    let x0 = null;
    el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) cb(dx > 0 ? -1 : 1); }, { passive: true });
  }

  /* ---------- actions ---------- */
  let undoFn = null;
  const ACT = {
    skip: () => go('browse'),
    period: () => { st.period = st.period === 'monthly' ? 'weekly' : 'monthly'; refresh(); },
    setPeriod: b => { st.period = b.dataset.p; refresh(); },
    meals: b => { st.meals = +b.dataset.m; refresh(); },
    browseMenu: () => toast('اشترك عشان تختار وتبدّل وجباتك', { low: true }),
    openMeal: b => { st.mealDay = +b.dataset.d; go('meal'); },
    key: b => {
      const k = b.dataset.k, kind = cur.dataset.kind;
      if (kind === 'phone') {
        st.phone = k === 'x' ? st.phone.slice(0, -1) : (st.phone.length < 9 ? (st.phone || k === '5' ? st.phone + k : st.phone) : st.phone);
        if (!st.phone && k !== 'x' && k !== '5') toast('رقم الجوال السعودي يبدأ بـ 5', { low: true });
        cur.querySelector('[data-out]').innerHTML = phoneVal();
      } else if (kind === 'otp') {
        if (st.otp.length >= 4 && k !== 'x') return;
        st.otp = k === 'x' ? st.otp.slice(0, -1) : st.otp + k; updOtp(cur);
      }
    },
    otpGo: () => { if (st.otp.length < 4) { st.otp = '4821'; updOtp(cur); } },
    phoneNext: b => {
      const login = !!b.dataset.login;
      const next = () => go(login ? 'loginOtp' : 'otp');
      if (st.phone.length === 9) return next();
      // fill a demo number so the visitor can keep going
      const demo = '550123456'; st.phone = ''; let k = 0;
      const typ = () => { if (!cur.isConnected) return; st.phone += demo[k++]; cur.querySelector('[data-out]').innerHTML = phoneVal(); if (k < demo.length) later(typ, 55); else later(next, 350); };
      typ();
    },
    ch: b => {
      const c = b.dataset.c; st.name = c === 'x' ? st.name.slice(0, -1) : (st.name + c).slice(0, 24);
      cur.querySelector('[data-out]').innerHTML = nameVal();
    },
    fillName: () => { st.name = 'أحمد العتيبي'; ACT.ch({ dataset: { c: '' } }); },
    nameNext: () => { if (!st.name.trim()) { st.name = 'أحمد العتيبي'; ACT.ch({ dataset: { c: '' } }); later(() => go('address'), 350); } else go('address'); },
    toastLoc: () => toast('حدّدنا موقعك الحالي على الخريطة', { low: true }),
    start: b => { st.start = +b.dataset.d; refresh(); },
    startW: b => { const d = +b.dataset.d; const sun = d - ((2 + d - 1) % 7); if (sun >= 13) { st.start = sun; refresh(); } },
    pay: b => { st.payBy = b.dataset.k; cur.querySelectorAll('.pay').forEach(p => p.classList.toggle('on', p === b)); },
    payNow: b => { b.classList.add('loading'); b.innerHTML = '<span class="spin"></span>جاري الدفع…'; later(() => go('success', 'fade'), 1300); },
    enterApp: b => { if (b.dataset.n) toast('فعّلنا الإشعارات', { ms: 2200 }); st.loggedIn = true; enterApp(b.dataset.to); },
    allergy: b => { const a = b.dataset.a; st.allergies.has(a) ? st.allergies.delete(a) : st.allergies.add(a); refresh(); },
    prefAlg: b => { const a = b.dataset.a; st.prefAlg.has(a) ? st.prefAlg.delete(a) : st.prefAlg.add(a); refresh(); },
    invF: b => { st.invF = b.dataset.f; refresh(); },
    ntfF: b => { st.ntfF = b.dataset.f; refresh(); },
    nch: b => { const c = b.dataset.c, S = st.nch; S.has(c) ? S.delete(c) : S.add(c); b.classList.toggle('on', S.has(c)); b.innerHTML = (S.has(c) ? I('check') : '') + c; },
    diet: b => { st.diet = b.dataset.v; refresh(); },
    savePrefs: () => { toast('حفظنا تفضيلاتك، وبنطبقها من توصيل بكرة', { low: true }); later(back, 900); },
    menuTab: b => { st.menuTab = b.dataset.t; render('menu', 'fade'); },
    menuDay: b => { st.menuDay = +b.dataset.d; refresh(); },
    remind: () => toast('بنرسل لك إشعار أول ما ينزل المنيو'),
    swapTo: b => doSwap(+b.dataset.d, b.dataset.k),
    fav: b => { const k = st.week[st.mealDay]; st.fav.has(k) ? st.fav.delete(k) : st.fav.add(k); b.classList.toggle('on'); toast(st.fav.has(k) ? 'أضفناها للمفضلة، وبتظهر لك أكثر' : 'شلناها من المفضلة', { low: true, ms: 2000 }); },
    swapSheet: () => {
      const d = st.mealDay, w = dayOf(d);
      const keys = [st.week[d], ...Object.keys(MEALS).filter(k => k !== st.week[d] && k !== 'rice').slice(0, 2)];
      let pick = keys[0];
      const p = sheet(`<h2 class="sh-t">اختر وجبة بديلة</h2><div class="sh-s">ليوم ${w.n} ${N(d)} ديسمبر</div>
        <div class="opts">${keys.map((k, i) => { const m = MEALS[k]; const diff = m.kcal - mealOf(d).kcal; return `<button class="opt ${i === 0 ? 'on' : ''}" data-pick="${k}"><span class="th"><img src="${m.thumb || m.img}" alt=""></span><div class="grow"><div class="nm">${m.name}</div><div class="meta"><span>${N(m.kcal)} سعرة</span><i></i>${i === 0 ? '<em>الحالية</em>' : `<span class="num">${diff > 0 ? '+' : '−'}${Math.abs(diff)}</span>`}${m.tag ? `<em class="g">${m.tag}</em>` : ''}</div></div><span class="radio"></span></button>`; }).join('')}</div>
        <button class="btn" data-act="confirmSwap">تأكيد التبديل</button>`, 'sheet sw-sh');
      p.addEventListener('click', e => { const o = e.target.closest('[data-pick]'); if (!o) return; pick = o.dataset.pick; p.querySelectorAll('.opt').forEach(x => x.classList.toggle('on', x === o)); p.dataset.pick = pick; });
      p.dataset.pick = pick;
    },
    confirmSwap: () => { const p = ov[1]; const k = p && p.dataset.pick; const d = st.mealDay; closeOverlay(); if (k && k !== st.week[d]) { doSwap(d, k); later(refresh, 280); } },
    closeSheet: () => closeOverlay(),
    orderDetails: () => sheet(`<h2 class="h2">تفاصيل الطلب ${N('#48213')}</h2><div class="list" style="margin-top:14px"><div class="li">${I('meal')}<span>${MEALS.chicken.name}</span></div><div class="li">${I('leaf')}<span>سلطة جانبية + عصير برتقال</span></div><div class="li">${I('pin')}<span>برج الأمير، الدور ${N(7)}</span></div></div><button class="btn" style="margin-top:16px" data-act="closeSheet">تمام</button>`),
    call: () => toast('هنا يفتح الاتصال بالمندوب', { low: true }),
    chatC: () => toast('هنا تفتح المحادثة', { low: true }),
    arrived: () => { toast('وصل طلبك، بالعافية!', { low: true }); later(() => curId === 'track' && go('rate'), 1500); },
    star: b => { st.rate = +b.dataset.n; cur.querySelectorAll('.stars button').forEach(x => { x.classList.toggle('on', +x.dataset.n <= st.rate); x.classList.remove('pop'); }); void b.offsetWidth; b.classList.add('pop'); cur.querySelector('[data-word]').textContent = ['', 'ما عجبتني', 'مقبولة', 'كويسة', 'حلوة!', 'رهيبة!'][st.rate]; },
    like: b => { const c = b.dataset.c; st.likes.has(c) ? st.likes.delete(c) : st.likes.add(c); b.classList.toggle('on'); b.innerHTML = (st.likes.has(c) ? I('check') : '') + c; },
    repeat: b => { st.repeat = !st.repeat; b.querySelector('.check').classList.toggle('on', st.repeat); },
    pauseDay: b => {
      const d = +b.dataset.d; const w = dayOf(d - 7 * Math.floor((d - 13) / 7)) || { n: '' };
      if (st.paused.has(d)) { st.paused.delete(d); refresh(); return toast(`رجّعنا يوم ${w.n} ${d}`, { ms: 2000 }); }
      const endNow = 31 + st.paused.size, endNew = endNow + 1;
      const fmt = e => e <= 31 ? `الخميس ${N(e)} ديسمبر` : `${['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'][(e - 32) % 5]} ${N(e - 31 + 2)} يناير`;
      const m = MEALS[st.week[d]] || MEALS.rice;
      sheet(`<div class="ph"><div class="dtile"><small>${w.n}</small><b>${N(d)}</b><span>ديسمبر</span></div><h2>توقف يوم ${w.n}؟</h2></div>
        <p class="pd">ما راح نوصّل وجبة هذا اليوم، وما تنخصم من باقتك. نضيف يوم بداله في آخر اشتراكك.</p>
        <div class="pm"><span class="th"><img src="${m.thumb || m.img}" alt=""></span><div class="grow"><span>وجبة هذا اليوم</span><b>${m.short}</b></div></div>
        <div class="pe"><span class="ci">${I('cal')}</span><div class="grow"><span>آخر يوم في اشتراكك صار</span><div><b>${fmt(endNew)}</b><s>${fmt(endNow)}</s></div></div><em>+ يوم</em></div>
        <button class="btn" data-act="confirmPause" data-d="${d}">أوقف هذا اليوم</button><button class="btn ghost cx" data-act="closeSheet">إلغاء</button>
        <div class="pl">آخر وقت لإيقاف ${w.n}: ${(dayOf(d - 7 * Math.floor((d - 13) / 7) - 1) || dayOf(17)).n} ${N(8)} مساءً</div>`, 'sheet ps-sh');
    },
    confirmPause: b => {
      const d = +b.dataset.d; st.paused.add(d); closeOverlay(); refresh();
      const endNew = 31 + st.paused.size;
      undoFn = () => { st.paused.delete(d); refresh(); };
      toast(`<b>تم إيقاف ${(dayOf(d - 7 * Math.floor((d - 13) / 7)) || { n: '' }).n} ${N(d)} ديسمبر</b><br><span style="opacity:.75">وصار اشتراكك ينتهي ${endNew <= 31 ? N(endNew) + ' ديسمبر' : N(endNew - 31 + 2) + ' يناير'}</span>`, { undo: true, ms: 4500 });
    },
    undo: b => { undoFn && undoFn(); undoFn = null; b.closest('.toast').remove(); },
    renewNow: b => { b.innerHTML = '<span class="spin"></span>'; later(() => { back(); toast('تم! باقتك الجديدة تبدأ بعد ما تخلص الحالية'); }, 1100); },
    toggleSw: b => b.classList.toggle('on'),
    invoice: () => toast('هنا تفتح الفاتورة بصيغة PDF', { low: true }),
    download: () => toast('جهّزنا الكشف، تلقاه في التنزيلات', { low: true }),
    editProfile: () => toast('هنا تعدّل اسمك ورقمك', {}),
    share: () => toast('نسخنا رمز الدعوة: AHMED40'),
    about: () => sheet(`<div class="center"><div style="width:96px;height:96px;border-radius:50%;margin:0 auto;background:#fff url(logo.webp) center/118%;box-shadow:0 0 0 5px #fff,0 8px 24px rgba(0,0,0,.1)"></div><h2 class="h2" style="margin-top:14px">بقشة</h2><p class="sub">وجبات بيتية يومية توصلك دوامك في جدة. صمّم التطبيق ونفّذ واجهاته عمار بديع.</p><button class="btn" style="margin-top:16px" data-act="closeSheet">تمام</button></div>`),
    notif: b => { const k = b.dataset.k; st.notif[k] = !st.notif[k]; b.classList.toggle('on', st.notif[k]); },
    faq: b => b.parentElement.classList.toggle('open'),
    readAll: () => { st.readAll = true; refresh(); toast('قرأت كل الإشعارات', { low: true, ms: 1800 }); },
    toast: b => toast(b.dataset.t, { low: !cur.classList.contains('has-tabs') }),
    logout: () => sheet(`<div class="ic">${I('logout')}</div><h2>تبي تسجّل خروج؟</h2><p>اشتراكك ووجباتك محفوظة، وترجع برقم جوالك.</p><button class="btn dng" data-act="doLogout">تسجيل الخروج</button><button class="btn line cx" data-act="closeSheet">إلغاء</button>`, 'dlg lo'),
    doLogout: () => { st = S0(); tabs.classList.add('hide'); reset('splash'); },
  };
  function doSwap(d, k) {
    const was = st.week[d]; st.week[d] = k; st.swapped.add(d);
    undoFn = () => { st.week[d] = was; st.swapped.delete(d); if (curId === 'menu' || curId === 'meal') refresh(); };
    if (curId === 'menu') refresh();
    toast(`بدّلنا وجبة ${dayOf(d).n}<br><span style="opacity:.75">صارت: ${MEALS[k].name}</span>`, { undo: true, ms: 4000, low: curId === 'meal' });
  }

  /* ---------- tap handling ---------- */
  app.addEventListener('pointerdown', () => { touched = true; app.querySelectorAll('.acts.tap-on').forEach(a => { a.classList.remove('tap-on'); a.querySelector('.tapme')?.remove(); }); }, { capture: true, passive: true });
  app.addEventListener('click', e => {
    const t = e.target.closest('[data-go],[data-back],[data-tab],[data-act]');
    if (!t || !app.contains(t)) return;
    if (t.hasAttribute('data-act')) { const f = ACT[t.dataset.act]; f && f(t, e); return; }
    if (t.hasAttribute('data-back')) return back();
    if (t.hasAttribute('data-tab')) { const id = t.dataset.tab; if (id !== curId) reset(id, 'fade'); else cur.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (t.dataset.go) go(t.dataset.go, t.closest('.splash') ? 'fade' : 'push');
  });

  // keyboard: Escape goes back (handy on a computer)
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (ov.length) closeOverlay(); else back(); } });

  // let the parent page restart the demo (the "start again" button under the phone)
  addEventListener('message', e => { if (e.data === 'buqsha:restart') { touched = false; st = S0(); tabs.classList.add('hide'); reset('splash'); } });

  const startAt = new URLSearchParams(location.search).get('screen');
  if (startAt && SCREENS[startAt]) { if (SCREENS[startAt]().tab) st.loggedIn = true; render(startAt); } else render('splash');
})();
