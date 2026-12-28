/* Learning Irish word flashcards: see an Irish word, pick what it means.
   Works offline. Best score stays on this phone. The speaker button
   (data-say) is handled by app.js and is just for learning, not scored. */
(function () {
  "use strict";

  // ga = Irish spelling, say = how it sounds (English letters), means = answer, note = shown after.
  const WORDS = [
    { ga: "rince", say: "RIN-kuh", means: "Dance", note: "You'll see it in An Coimisiún le Rincí Gaelacha: the Commission for Irish Dances." },
    { ga: "ceol", say: "kyohl", means: "Music", note: "Ceol agus rince means music and dance." },
    { ga: "rinceoir", say: "RIN-kyore", means: "Dancer", note: "It's rince (dance) with -oir on the end, which means a person who does it." },
    { ga: "croí", say: "kree", means: "Heart", note: "Mo chroí (muh kree) means my heart." },
    { ga: "grá", say: "graw", means: "Love", note: "Mo ghrá (muh graw) means my love." },
    { ga: "feis", say: "fesh", means: "Festival", note: "That's why a dance competition is called a feis. More than one is feiseanna." },
    { ga: "céilí", say: "KAY-lee", means: "A dance party", note: "A céilí is a social night of group dancing, and céilí dances are the team dances." },
    { ga: "cara", say: "KAR-uh", means: "Friend", note: "Your dance friends are your cairde (KAR-juh)." },
    { ga: "ádh mór", say: "aw MORE", means: "Good luck", note: "A perfect thing to say to a friend before they dance!" },
    { ga: "fáilte", say: "FAWL-chuh", means: "Welcome", note: "Céad míle fáilte means a hundred thousand welcomes." },
    { ga: "sláinte", say: "SLAWN-chuh", means: "Health", note: "People say it like cheers when they raise a glass." },
    { ga: "Éire", say: "AIR-uh", means: "Ireland", note: "Where Irish dance comes from." },
    { ga: "bróga", say: "BRO-guh", means: "Shoes", note: "Bróga rince are dance shoes, hard or soft." },
    { ga: "gúna", say: "GOO-nuh", means: "Dress", note: "A solo dress is a big part of a dancer's look." },
    { ga: "amhrán", say: "OW-rawn", means: "Song", note: "Sean-nós amhráin are old-style Irish songs." },
    { ga: "múinteoir", say: "MOON-chore", means: "Teacher", note: "Your dance teacher is your múinteoir rince." },
    { ga: "máthair", say: "MAW-her", means: "Mother", note: "Every feis needs a busy máthair or two!" },
    { ga: "athair", say: "AH-her", means: "Father", note: "Often found carrying the wig bag." },
    { ga: "slán", say: "slawn", means: "Goodbye", note: "It comes from the word for safe, so it means go safely." },
    { ga: "dia duit", say: "DEE-uh gwitch", means: "Hello", note: "It means God be with you. The reply is dia is muire duit." },
    // Everyday words and greetings (added update 104)
    { ga: "cairdeas", say: "KAR-juss", means: "Friendship", note: "It comes from cara (friend). You'll see it on Irish friendship gifts." },
    { ga: "deas", say: "jass", means: "Nice", note: "Gúna deas (GOO-nuh jass) means a nice dress." },
    { ga: "maith", say: "mah", means: "Good", note: "You'll find it in lots of greetings, like maidin mhaith (good morning)." },
    { ga: "maidin mhaith", say: "MAD-jin WAH", means: "Good morning", note: "People also say dia duit ar maidin, God be with you this morning." },
    { ga: "tráthnóna maith", say: "TRAW-NO-nuh MAH", means: "Good evening", note: "Tráthnóna covers the afternoon and the evening, so it works for both." },
    { ga: "oíche mhaith", say: "EE-huh WAH", means: "Good night", note: "Oíche means night. In the south of Ireland mhaith sounds more like vah." },
    { ga: "go raibh maith agat", say: "guh rev mah AG-ut", means: "Thank you", note: "Word for word it means may you have good. Say it to a friend who lends you sock glue!" },
    { ga: "le do thoil", say: "leh duh HULL", means: "Please", note: "Put it on the end of any ask, just like in English." },
    { ga: "conas atá tú?", say: "KUN-us uh-TAW too", means: "How are you?", note: "In the west you'll also hear cén chaoi a bhfuil tú? (kayn khee uh will too)." },
    { ga: "tá mé go maith", say: "taw may guh MAH", means: "I'm well", note: "The answer to conas atá tú? It means I am good." },
    { ga: "maith thú", say: "mah HOO", means: "Well done", note: "The perfect thing to say when your dancer comes off stage." },
    { ga: "go hiontach", say: "guh HUN-tuck", means: "Wonderful", note: "Use it for anything brilliant, like a recall or a new medal." },
    { ga: "álainn", say: "AW-lin", means: "Beautiful", note: "Gúna álainn means a beautiful dress." },
    { ga: "sásta", say: "SAWS-tuh", means: "Happy", note: "It means happy or pleased. Tá mé sásta means I'm happy." },
    { ga: "Nollaig shona", say: "NUL-ig HUN-uh", means: "Happy Christmas", note: "Nollaig means Christmas. Add duit (ditch) to say it to one person." },
    { ga: "lá breithe sona", say: "LAW BREH-huh SUN-uh", means: "Happy birthday", note: "Lá breithe means birthday, word for word day of birth." },
    { ga: "slán abhaile", say: "slawn uh-WAL-yuh", means: "Safe home", note: "A lovely way to say goodbye after a long feis day." },
    { ga: "ceart go leor", say: "kyart guh LYORE", means: "Okay", note: "It means all right or fine. Ceart means right." },
    { ga: "craic", say: "crack", means: "Fun", note: "Good craic means a great time, like a fun céilí." },
    { ga: "iníon", say: "in-EEN", means: "Daughter", note: "M'iníon (min-EEN) means my daughter." },
    { ga: "mac", say: "mock", means: "Son", note: "That's where surnames like MacCarthy come from: son of Carthy." },
    { ga: "deirfiúr", say: "DREH-foor", means: "Sister", note: "Dance sisters can feel like real ones!" },
    { ga: "deartháir", say: "DRAW-her", means: "Brother", note: "Brothers dance too, and plenty are champions." },
    { ga: "seanmháthair", say: "SHAN-waw-her", means: "Grandmother", note: "Sean means old, so it's old mother. Many say mamó (MAM-oh) for granny." }
  ];
  // St. Patrick's Day words: their own small set at #/games/gaelic/patrick. The link always
  // works (for App Review and the App Store event); the card in the app shows from OPENS.
  const PATRICK = [
    { ga: "Lá Fhéile Pádraig", say: "law AY-luh PAW-drig", means: "St. Patrick's Day", note: "Word for word it's the day of Patrick's festival. The fh is silent." },
    { ga: "Lá Fhéile Pádraig sona duit", say: "law AY-luh PAW-drig SUN-uh ditch", means: "Happy St. Patrick's Day", note: "Say it to one person. For a whole team, swap duit for daoibh (DEE-iv)." },
    { ga: "Beannachtaí na Féile Pádraig", say: "BAN-ukh-tee nuh FAY-luh PAW-drig", means: "St. Patrick's Day blessings", note: "A traditional greeting you'll see on cards. Beannacht means a blessing." },
    { ga: "Naomh Pádraig", say: "neev PAW-drig", means: "Saint Patrick", note: "Naomh means saint. Some parts of Ireland say it more like nayv." },
    { ga: "seamróg", say: "SHAM-rohg", means: "Shamrock", note: "The English word shamrock comes from this one." },
    { ga: "paráid", say: "PAH-rawj", means: "Parade", note: "Many dance schools perform in one on March 17." },
    { ga: "banna máirseála", say: "BAN-uh MAWR-shaw-luh", means: "Marching band", note: "Banna means band, like the one leading the parade." },
    { ga: "bualadh bos", say: "BOO-luh BUSS", means: "Applause", note: "Word for word it means hitting palms. What every dancer loves to hear!" },
    { ga: "bratach", say: "BRAH-tukh", means: "Flag", note: "Bratach na hÉireann is the flag of Ireland." },
    { ga: "glas", say: "gloss", means: "Green", note: "Glas is the green of grass and shamrocks. For a bright green dress, use uaine (OO-in-yuh)." },
    { ga: "cláirseach", say: "KLAWR-shukh", means: "Harp", note: "The harp is a national symbol of Ireland." },
    { ga: "céad míle fáilte", say: "kayd MEE-luh FAWL-chuh", means: "A hundred thousand welcomes", note: "Céad is a hundred, míle is a thousand and fáilte is welcome." },
    { ga: "Éirinn go brách", say: "AIR-in guh BRAWKH", means: "Ireland forever", note: "In English it's often written Erin go bragh." },
    { ga: "Béal Feirste", say: "bayl FER-shtuh", means: "Belfast", note: "The Irish name for Belfast, a host city of the World Irish Dancing Championships." }
  ];
  const OPENS = new Date(2027, 2, 8); // March 8, 2027, on the phone's own clock
  const SETS = {
    "": { key: "pid.gaelic", title: "Learning Irish", words: WORDS },
    patrick: { key: "pid.gaelic.patrick", title: "Say It in Irish", words: PATRICK }
  };

  const ls = {
    load(key) { try { return Object.assign({ best: 0, played: 0 }, JSON.parse(localStorage.getItem(key) || "{}")); } catch (e) { return { best: 0, played: 0 }; } },
    save(key, N) { try { localStorage.setItem(key, JSON.stringify(N)); } catch (e) { /* still playable */ } }
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const speaker = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  window.PID_GAELIC = function (A) {
    const { esc } = A;
    const TOTAL = 10; // questions per game, picked at random
    let set = SETS[""], words = set.words;
    let N = ls.load(set.key);
    let game = null; // { order: [wordIdx], opts: [[wordIdx x4]], round, score, answered, picks }

    const wordCard = (w) => `<div class="card tq-review"><strong lang="ga">${esc(w.ga)}</strong> <span class="muted">· ${esc(w.means)}</span>
            <div class="small"><button type="button" class="say" data-say="${esc(w.say)}" aria-label="Hear it: ${esc(w.say)}">${speaker}${esc(w.say)}</button></div></div>`;

    function newGame() {
      const order = shuffle(words.map((_, i) => i)).slice(0, TOTAL);
      const opts = order.map((w) => shuffle([w, ...shuffle(words.map((_, i) => i).filter((i) => i !== w)).slice(0, 3)]));
      game = { order, opts, round: 0, score: 0, answered: false, picks: [] };
    }

    function screen(name) {
      const s = SETS[name === "patrick" ? name : ""];
      if (s !== set) { set = s; words = s.words; game = null; } // moved between the two sets
      N = ls.load(set.key);
      const pat = set === SETS.patrick;
      if (!game) {
        return {
          title: set.title, tab: "home", back: true,
          html: `
          <section class="card nd-intro">
            <div class="tq-big" aria-hidden="true">☘️</div>
            <h3>${pat ? "Say it in Irish for St. Patrick's Day" : "How many Irish words do you know?"}</h3>
            <p class="muted">${pat ? "Greetings and parade day words in Irish. Tap each one below to hear it, then test yourself or the whole family." : `You'll see ${TOTAL} words, picked at random from ${words.length}, in Irish (Gaeilge, said GAYL-gyuh). Pick what each one means. Tap the speaker to hear how it sounds.`}</p>
            <button type="button" class="btn block" data-gw-start>Start</button>
            ${N.best ? `<p class="small muted" style="margin:10px 0 0">Your best: ${N.best} of ${TOTAL}</p>` : ""}
          </section>
          ${pat ? `<h3 class="tq-review-h">Learn the words</h3>${words.map(wordCard).join("")}` : new Date() >= OPENS ? `<a class="card game-card" href="#/games/gaelic/patrick">
            <span class="ico" aria-hidden="true">🎉</span>
            <span class="game-body"><strong>Say It in Irish</strong>
              <span class="small muted">St. Patrick's Day greetings and words, and how to say them</span></span>
            <span class="btn sm">Open</span>
          </a>` : ""}`
        };
      }
      if (game.round >= TOTAL) {
        const sc = game.score;
        return {
          title: set.title, tab: "home", back: true,
          html: `
          <section class="card tq-done">
            <div class="tq-big">${sc === TOTAL ? "☘️☘️☘️" : sc >= 8 ? "☘️☘️" : "☘️"}</div>
            <h3>${sc} of ${TOTAL} words right</h3>
            <p class="muted">${sc === TOTAL ? "Maith thú! (mah HOO), that means well done!" : sc >= 8 ? "Great job! You know lots of Irish." : "Every dancer starts somewhere. Play again to learn them all."}</p>
            <p class="small">Your best: ${Math.max(N.best, sc)} of ${TOTAL}</p>
            <button type="button" class="btn block" data-gw-start>Play again</button>
          </section>
          <h3 class="tq-review-h">This game's words</h3>
          ${game.order.map((i) => words[i]).map(wordCard).join("")}`
        };
      }
      const w = words[game.order[game.round]];
      return {
        title: set.title, tab: "home", back: true,
        html: `
        <div class="row between ws-stats small"><span>Word ${game.round + 1} of ${TOTAL}</span><span>${game.score} right</span></div>
        <div class="tq-dots gw-dots">${game.order.map((_, i) => `<i class="${i < game.round ? (game.picks[i] ? "ok" : "no") : i === game.round ? "now" : ""}"></i>`).join("")}</div>
        <section class="card gw-card">
          <div class="gw-word" lang="ga">${esc(w.ga)}</div>
          <button type="button" class="say" data-say="${esc(w.say)}" aria-label="Hear it: ${esc(w.say)}">${speaker}${esc(w.say)}</button>
        </section>
        <p class="small muted" style="text-align:center;margin:4px 0 10px">What does it mean?</p>
        <div class="stack">${game.opts[game.round].map((k) => `<button type="button" class="btn ghost block tq-opt" data-gw="${k}" ${game.answered ? "disabled" : ""}>${esc(words[k].means)}</button>`).join("")}</div>
        <div id="gwWhy" class="tq-why" hidden></div>`
      };
    }

    function answer(k) {
      if (!game || game.answered) return;
      const right = game.order[game.round];
      const ok = k === right;
      game.answered = true; game.picks[game.round] = ok; if (ok) game.score++;
      document.querySelectorAll("[data-gw]").forEach((b) => { const v = Number(b.dataset.gw); b.disabled = true; if (v === right) b.classList.add("right"); else if (v === k) b.classList.add("wrong"); });
      const w = words[right];
      const why = document.getElementById("gwWhy"); why.hidden = false;
      const last = game.round + 1 >= TOTAL;
      why.innerHTML = `<p><strong>${ok ? "Yes! 😀" : `${esc(w.ga)} means ${esc(w.means.toLowerCase())}.`}</strong> ${esc(w.note)}</p><button type="button" class="btn block" data-gw-next>${last ? "See my score" : "Next word"}</button>`;
      if (navigator.vibrate) try { navigator.vibrate(ok ? 15 : [10, 40, 10]); } catch (e) { /* ignore */ }
      try { why.scrollIntoView({ behavior: "smooth", block: "end" }); } catch (e) { /* ignore */ }
    }

    function next() {
      game.round++; game.answered = false;
      if (game.round >= TOTAL) {
        N.played = (N.played || 0) + 1;
        const newBest = game.score > (N.best || 0);
        if (newBest) N.best = game.score;
        ls.save(set.key, N);
        if (game.score === TOTAL && window.PID_CELEBRATE) setTimeout(() => window.PID_CELEBRATE("Maith thú!", `All ${TOTAL} Irish words right. Well done! ☘️`, { shamrocks: true }), 300);
        else if (newBest && N.played > 1) A.toast(`New best: ${game.score} of ${TOTAL}`);
        if (game.score !== TOTAL && window.PID_POP) setTimeout(() => window.PID_POP("done", newBest && N.played > 1 ? "New best! 👍" : ""), 500);
      }
      A.rerender();
      try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    }

    document.getElementById("app").addEventListener("click", (e) => {
      const t = e.target.closest("[data-gw-start], [data-gw], [data-gw-next]"); if (!t) return;
      if (t.dataset.gwStart !== undefined) { newGame(); A.rerender(); return; }
      if (t.dataset.gw !== undefined) { answer(Number(t.dataset.gw)); return; }
      if (t.dataset.gwNext !== undefined) next();
    });
    window.addEventListener("hashchange", () => { if (!/^#\/games\/gaelic/.test(location.hash)) game = null; });
    window.PID_GAELIC.current = () => game; // for tests

    return {
      screen,
      status() { const b = ls.load(SETS[""].key).best; return b ? `Best: ${b} of ${TOTAL}` : `${WORDS.length} words to learn`; }
    };
  };
})();
