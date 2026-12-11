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
  const KEY = "pid.gaelic";

  const ls = {
    load() { try { return Object.assign({ best: 0, played: 0 }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return { best: 0, played: 0 }; } },
    save(N) { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch (e) { /* still playable */ } }
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const speaker = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  window.PID_GAELIC = function (A) {
    const { esc } = A;
    const TOTAL = Math.min(10, WORDS.length); // questions per game, picked at random
    let N = ls.load();
    let game = null; // { order: [wordIdx], opts: [[wordIdx x4]], round, score, answered, picks }

    function newGame() {
      const order = shuffle(WORDS.map((_, i) => i)).slice(0, TOTAL);
      const opts = order.map((w) => shuffle([w, ...shuffle(WORDS.map((_, i) => i).filter((i) => i !== w)).slice(0, 3)]));
      game = { order, opts, round: 0, score: 0, answered: false, picks: [] };
    }

    function screen() {
      N = ls.load();
      if (!game) {
        return {
          title: "Learning Irish", tab: "home", back: true,
          html: `
          <section class="card nd-intro">
            <div class="tq-big" aria-hidden="true">☘️</div>
            <h3>How many Irish words do you know?</h3>
            <p class="muted">You'll see ${TOTAL} words, picked at random from ${WORDS.length}, in Irish (Gaeilge, said GAYL-gyuh). Pick what each one means. Tap the speaker to hear how it sounds.</p>
            <button type="button" class="btn block" data-gw-start>Start</button>
            ${N.best ? `<p class="small muted" style="margin:10px 0 0">Your best: ${N.best} of ${TOTAL}</p>` : ""}
          </section>`
        };
      }
      if (game.round >= TOTAL) {
        const sc = game.score;
        return {
          title: "Learning Irish", tab: "home", back: true,
          html: `
          <section class="card tq-done">
            <div class="tq-big">${sc === TOTAL ? "☘️☘️☘️" : sc >= 8 ? "☘️☘️" : "☘️"}</div>
            <h3>${sc} of ${TOTAL} words right</h3>
            <p class="muted">${sc === TOTAL ? "Maith thú! (mah HOO), that means well done!" : sc >= 8 ? "Great job! You know lots of Irish." : "Every dancer starts somewhere. Play again to learn them all."}</p>
            <p class="small">Your best: ${Math.max(N.best, sc)} of ${TOTAL}</p>
            <button type="button" class="btn block" data-gw-start>Play again</button>
          </section>
          <h3 class="tq-review-h">This game's words</h3>
          ${game.order.map((i) => WORDS[i]).map((w) => `<div class="card tq-review"><strong>${esc(w.ga)}</strong> <span class="muted">· ${esc(w.means)}</span>
            <div class="small"><button type="button" class="say" data-say="${esc(w.say)}" aria-label="Hear it: ${esc(w.say)}">${speaker}${esc(w.say)}</button></div></div>`).join("")}`
        };
      }
      const w = WORDS[game.order[game.round]];
      return {
        title: "Learning Irish", tab: "home", back: true,
        html: `
        <div class="row between ws-stats small"><span>Word ${game.round + 1} of ${TOTAL}</span><span>${game.score} right</span></div>
        <div class="tq-dots gw-dots">${game.order.map((_, i) => `<i class="${i < game.round ? (game.picks[i] ? "ok" : "no") : i === game.round ? "now" : ""}"></i>`).join("")}</div>
        <section class="card gw-card">
          <div class="gw-word" lang="ga">${esc(w.ga)}</div>
          <button type="button" class="say" data-say="${esc(w.say)}" aria-label="Hear it: ${esc(w.say)}">${speaker}${esc(w.say)}</button>
        </section>
        <p class="small muted" style="text-align:center;margin:4px 0 10px">What does it mean?</p>
        <div class="stack">${game.opts[game.round].map((k) => `<button type="button" class="btn ghost block tq-opt" data-gw="${k}" ${game.answered ? "disabled" : ""}>${esc(WORDS[k].means)}</button>`).join("")}</div>
        <div id="gwWhy" class="tq-why" hidden></div>`
      };
    }

    function answer(k) {
      if (!game || game.answered) return;
      const right = game.order[game.round];
      const ok = k === right;
      game.answered = true; game.picks[game.round] = ok; if (ok) game.score++;
      document.querySelectorAll("[data-gw]").forEach((b) => { const v = Number(b.dataset.gw); b.disabled = true; if (v === right) b.classList.add("right"); else if (v === k) b.classList.add("wrong"); });
      const w = WORDS[right];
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
        ls.save(N);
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
      status() { N = ls.load(); return N.best ? `Best: ${N.best} of ${TOTAL}` : `${WORDS.length} words to learn`; }
    };
  };
})();
