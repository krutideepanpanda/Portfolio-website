import QR from "qrcode";
import decode from "jsqr";
import { bank, games, movies, people } from "./data";
const view = document.querySelector<HTMLElement>("#view")!,
  status = document.querySelector("output")!;
const show = (html: string) => {
  view.innerHTML = html;
  status.textContent = "";
};
const error = (s: any) => (status.textContent = String(s));
const button = (label: string, action: string, alt = false) =>
  `<button class="${alt ? "alt" : ""}" value="${action}">${label}</button>`;
const form = (html: string) => "<form>" + html + "</form>";
const field = (label: string, name: string, value: number, max = 900) =>
  `<label>${label}<input type=number required min=1 max=${max} name=${name} value=${value}></label>`;
const select = (label: string, name: string, options: string[]) =>
  `<label>${label}<select name=${name}>${options.map((s, i) => '<option value="' + i + '">' + s + "</option>").join("")}</select></label>`;
const shuffle = <T>(list: T[]) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const titles = [
  "Mafia",
  "Dumb Charades",
  "Bluff",
  "Trivia",
  "Who Am I?",
  "Table games",
];
const notes = [
  "Secret roles · 4+",
  "Act & guess · 2+",
  "Call the bluff · 3+",
  "Solo or teams",
  "Yes or no · 2+",
  "Cups, paper & pens",
];
const categories = Object.keys(bank),
  eras = [
    "1970s and earlier",
    "1980s",
    "1990s",
    "2000s",
    "2010s",
    "2020 onwards",
  ];
const ranks = "A 2 3 4 5 6 7 8 9 10 J Q K".split(" ");
const players: string[] = [],
  links: RTCDataChannel[] = [];
let guest: RTCDataChannel | undefined,
  code = "",
  mode = -1,
  active = false,
  end = 0,
  round = 0;
let turn = 0,
  phase = "",
  result = "",
  roles: string[] = [],
  alive: number[] = [],
  picks = new Map<number, number>(),
  victims: number[] = [];
let teams: number[] = [],
  scores: number[] = [],
  answers: string[] = [],
  pool: string[] = [],
  prompt = "",
  answer = "",
  duration = 0,
  level = 0,
  category = 0;
let hands: string[][] = [],
  pile: string[] = [],
  last = -1,
  count = 0,
  claim = "",
  passes = 0;
const ids = () => players.map((_, i) => i);
const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const next = (n: number) => (n + 1) % players.length;
const choices = (list: number[], prefix: string) =>
  list.map((i) => button(players[i], prefix + i)).join("");
const settings = () =>
  [
    field("Mafia", "kill", 1) +
      field("Healers", "heal", 1) +
      field("Discussion seconds", "seconds", 180),
    field("Teams", "teams", 2, players.length) +
      field("Seconds per guess", "seconds", 240) +
      "<p>Starter films · ratings unverified</p>" +
      eras
        .map(
          (s, i) =>
            `<label><input type=checkbox checked name=e${i}> ${s}</label>`,
        )
        .join(""),
    field("Decks without jokers", "decks", 1, 6),
    select("Category", "cat", categories) +
      select("Difficulty", "level", ["Easy", "Medium", "Hard", "Adaptive"]) +
      field("Seconds", "seconds", 45) +
      '<p>Choose a team on each phone before starting. Adaptive plays three questions.</p><details><summary>Play a local song instead</summary><p>Choose a track you have permission to play. The first 14 seconds play on this phone only. The host knows the answer and should sit out.</p><input type=file accept="audio/*" aria-label="Song"><label>Song title<input name=song maxlength=80></label></details>',
    "<p>Hold your screen facing out. Ask one yes/no question per turn. Reveal when you have a guess.</p>",
    "",
  ][mode];
const teamNames = ["Solo", ...ids().map((i) => "Team " + (i + 1))];
let groups: number[] = [];
let clip: HTMLAudioElement | undefined,
  clipURL = "";
function stopClip() {
  clip?.pause();
  if (clipURL) URL.revokeObjectURL(clipURL);
  clipURL = "";
  clip = undefined;
}
function screen(i: number) {
  const host = i === 0;
  const back = host ? button("Return to lobby", "home", true) : "";
  if (mode < 0)
    return (
      `<h1>Pick a game.</h1><article>Room · ${code} · ${players.length} here<p>${players.join(" · ")}</p>${host ? button("+ Add player", "invite") : "The host starts each game."}</article><section>` +
      titles
        .map(
          (s, j) =>
            `<button style="--c:${["#bcadff", "#ffad80", "#90dfed", "#d5ff71", "#ffabcf", "#ffda78"][j]}" value="game${j}"><b>${["☾", "✳", "♠", "?", "◎", "⚄"][j]}</b>${s}<small>${notes[j]}</small></button>`,
        )
        .join("") +
      "</section>"
    );
  let html = "<h1>" + titles[mode] + "</h1>";
  if (mode === 5)
    return (
      html +
      games
        .map(
          ([name, kit, rules]) =>
            `<details><summary>${name}</summary><p>${kit}</p>${rules}</details>`,
        )
        .join("") +
      back
    );
  if (!active) {
    if (mode === 3)
      html +=
        form(
          select("Playing as " + teamNames[groups[i]], "group", teamNames) +
            button("Join", "team"),
        ) +
        "<p>" +
        players.map((p, j) => p + " · " + teamNames[groups[j]]).join("<br>") +
        "</p>";
    return (
      html +
      (host
        ? form(settings() + button("Start game", "start"))
        : "Waiting for host…") +
      back
    );
  }
  html += "<small>ROUND " + round + "</small><time></time>";
  if (result) html += "<article>" + result + "</article>";
  if (phase === "done") return html + (mode === 3 ? scoreboard() : "") + back;
  if (mode === 0) {
    html +=
      "<details><summary>Check your role</summary>" +
      roles[i] +
      "</details><h2>" +
      phase +
      "</h2>";
    if (!alive.includes(i)) html += "You are out.";
    else if (phase === "Discussion")
      html += host
        ? "Enter the town vote " +
          choices(alive, "vote") +
          button("Skip", "skip")
        : "Agree on a suspect and enter it on the host phone.";
    else if (phase === roles[i])
      html += picks.has(i)
        ? "Choice saved"
        : choices(
            alive.filter((j) => phase !== "Mafia" || roles[j] !== "Mafia"),
            "pick",
          );
    if (host)
      html += button(
        phase === "Check roles" ? "Town goes to sleep" : "Advance phase",
        "advance",
        true,
      );
  } else if (mode === 4) {
    html +=
      "<p>Face the screen away from you before showing the name.</p>" +
      button("Show to friends", "reveal") +
      "<article hidden><b>" +
      roles[i] +
      "</b></article>";
    if (host) html += button("New names", "more");
  } else if (mode === 2) {
    html +=
      "<article>" +
      players[turn] +
      " to play · " +
      pile.length +
      " in pile<p>" +
      (last < 0
        ? "New pile"
        : players[last] + " claims " + count + " × " + claim) +
      "</p>" +
      players.map((p, j) => p + " " + hands[j].length).join(" · ") +
      "</article>";
    if (last >= 0 && last !== i) html += button("Call bluff", "call");
    const cards = hands[i]
      .map(
        (c, j) =>
          `<label style="display:inline-block;margin-right:12px"><input type=checkbox name=c${j}> ${c}</label>`,
      )
      .join("");
    html += form(
      "<h2>Your hand</h2>" +
        cards +
        (turn === i
          ? (claim ? "" : select("Claim", "rank", ranks)) +
            button("Play", "play") +
            (last >= 0 ? button("Pass", "pass", true) : "")
          : ""),
    );
  } else {
    html += scoreboard();
    if (host && clip && phase !== "break")
      html += button("Replay clue", "replay");
    if (phase === "break")
      html += host ? button("Next round", "more") : "Waiting for host";
    else if (mode === 1 && teams[i] === turn)
      html += "<p>Act this film without speaking</p><b>" + answer + "</b>";
    else
      html +=
        "<h2>" +
        prompt +
        "</h2>" +
        (answers[teams[i]]
          ? "Answer locked"
          : form(
              '<input name=guess required maxlength=120 aria-label="Your guess" autocomplete=off>' +
                button("Submit", "guess"),
            ));
    if (host && phase !== "break") html += button("End round", "finish", true);
  }
  return html + "<hr>" + back;
}
function scoreboard() {
  return (
    "<article>" +
    players
      .map(
        (p, j) =>
          p +
          " · " +
          (mode === 1 ? "Team " + (teams[j] + 1) : teamNames[groups[j]]) +
          " · " +
          scores[teams[j]] +
          " pts",
      )
      .join("<br>") +
    "</article>"
  );
}
function sync() {
  ids().forEach((i) => {
    const html = screen(i);
    if (!i) show(html);
    else if (links[i]?.readyState === "open")
      links[i].send(JSON.stringify({ html, end }));
  });
}
function speak(s: string) {
  if (window.speechSynthesis) {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(s));
  }
}
function mafiaStep() {
  end = 0;
  if (phase === "Check roles" || phase === "Discussion") {
    phase = "Mafia";
    speak("Town goes to sleep. Mafia, open your eyes and choose whom to kill.");
  } else if (phase === "Mafia") {
    victims = [...picks.values()];
    phase = "Healer";
    speak(
      "Mafia, close your eyes. Healers, open your eyes and choose whom to save.",
    );
    picks.clear();
    if (!alive.some((j) => roles[j] === "Healer")) mafiaStep();
  } else {
    const saved = [...picks.values()];
    const dead = [...new Set(victims.filter((j) => !saved.includes(j)))];
    alive = alive.filter((j) => !dead.includes(j));
    result = dead.length
      ? "Eliminated · " + dead.map((j) => players[j]).join(", ")
      : "Everyone survived.";
    phase = "Discussion";
    speak("Healers, close your eyes. Town, wake up. " + result);
    end = Date.now() + duration;
    checkWin();
  }
  picks.clear();
}
function checkWin() {
  const n = alive.filter((j) => roles[j] === "Mafia").length;
  if (!n || 2 * n >= alive.length) {
    phase = "done";
    end = 0;
    result += n ? " Mafia wins!" : " Town wins!";
  }
  return phase === "done";
}
function newRound() {
  round++;
  result = "";
  answers = [];
  phase = "playing";
  if (mode === 4) {
    roles = shuffle(people).slice(0, players.length);
    return;
  }
  end = Date.now() + duration;
  if (mode === 1) {
    turn = (round - 1) % new Set(teams).size;
    answer = pool.pop()!;
    prompt = "Team " + (turn + 1) + " is acting. Guess the film.";
  } else if (clip) {
    prompt = "Name the song playing on the host phone.";
    playClip();
  } else {
    const difficulty = level === 3 ? round - 1 : level;
    const key = category * 3 + difficulty;
    if (!questions[key]?.length) {
      questions[key] = shuffle(
        Object.values(bank)[category].filter((_, i) => i % 3 === difficulty),
      );
    }
    [prompt, answer] = questions[key].pop()!.split("|");
  }
}
const questions: string[][] = [];
function playClip() {
  const sound = clip!;
  sound.currentTime = 0;
  sound.ontimeupdate = () => {
    if (sound.currentTime >= 14) sound.pause();
  };
  sound
    .play()
    .catch(() => error("Tap Replay clue or choose a supported audio file."));
}
function finish(winner = -1) {
  stopClip();
  end = 0;
  if (mode === 1 && winner >= 0) scores[winner]++;
  if (mode === 3)
    new Set(teams).forEach((t) => {
      if (normalize(answers[t] || "") === normalize(answer)) scores[t]++;
    });
  result =
    "Answer · " +
    answer +
    (winner >= 0 ? " · Team " + (winner + 1) + " scores!" : "");
  phase = (mode === 1 ? pool.length > 0 : level === 3 && round < 3)
    ? "break"
    : "done";
}
function resetPile() {
  last = -1;
  pile = [];
  claim = "";
  passes = 0;
  round++;
}
type Fields = Record<string, string>;
function act(i: number, a: string, f: Fields = {}) {
  const j = Number(a.match(/\d+$/)?.[0] ?? -1);
  const num = (k: string, n = 900) =>
    Number.isInteger(+f[k]) && +f[k] >= 0 && +f[k] <= n ? +f[k] : 0;
  if (!i && a === "home") {
    stopClip();
    mode = -1;
    active = false;
    end = 0;
    window.speechSynthesis?.cancel();
    sync();
    return;
  }
  if (!i && mode < 0 && a.startsWith("game") && titles[j]) {
    mode = j;
    groups = ids().map(() => 0);
    sync();
    return;
  }
  if (mode < 0) return;
  if (!active) {
    if (mode === 3 && a === "team") {
      groups[i] = num("group", players.length);
      sync();
      return;
    }
    if (i || a !== "start" || mode === 5) return;
    const n = players.length;
    if (n < [4, 2, 3, 1, 2][mode]) return error("Add more players first.");
    duration = 1000 * (num("seconds") || 180);
    round = 1;
    result = "";
    phase = "playing";
    turn = 0;
    if (mode === 0) {
      const k = num("kill"),
        h = num("heal");
      if (!k || !h || k * 2 >= n || k + h > n)
        return error("Choose fewer roles. Mafia must be a minority.");
      roles = shuffle(
        ids().map((x) => (x < k ? "Mafia" : x < k + h ? "Healer" : "Town")),
      );
      alive = ids();
      picks.clear();
      phase = "Check roles";
    } else if (mode === 2) {
      const deck = shuffle(
        Array.from({ length: num("decks", 6) || 1 }, () =>
          ranks.flatMap((r) => [..."♣♦♥♠"].map((s) => r + s)),
        ).flat(),
      );
      hands = ids().map((x) => deck.filter((_, y) => y % n === x));
      round = 0;
      resetPile();
    } else {
      pool = shuffle(movies.flatMap((arr, x) => (f["e" + x] ? arr : [])));
      if (mode === 1 && !pool.length) return error("Select at least one era.");
      category = num("cat", 5);
      level = num("level", 3);
      teams =
        mode === 1
          ? shuffle(ids().map((x) => x % Math.max(2, num("teams", n))))
          : groups.map((g, x) => g || n + 1 + x);
      scores = Array(2 * n + 1).fill(0);
      round = 0;
      newRound();
    }
    active = true;
    sync();
    return;
  }
  if (phase === "done") return;
  if (end && Date.now() >= end) {
    end = 0;
    expire();
    return;
  }
  if (mode === 0) {
    if (
      !i &&
      phase === "Discussion" &&
      (a === "skip" ||
        a === "advance" ||
        (a.startsWith("vote") && alive.includes(j)))
    ) {
      result = j < 0 ? "No vote." : players[j] + " was " + roles[j];
      alive = alive.filter((x) => x !== j);
      if (!checkWin()) {
        round++;
        mafiaStep();
      }
    } else if (!i && a === "advance") mafiaStep();
    else if (
      a.startsWith("pick") &&
      alive.includes(i) &&
      alive.includes(j) &&
      roles[i] === phase &&
      !picks.has(i) &&
      !(phase === "Mafia" && roles[j] === "Mafia")
    ) {
      picks.set(i, j);
      if (alive.filter((x) => roles[x] === phase).length === picks.size)
        mafiaStep();
      else {
        if (!i) show(screen(0));
        return;
      }
    } else return;
  } else if (mode === 2) {
    if (a === "call" && last >= 0 && last !== i) {
      const caught = pile.slice(-count).some((c) => c.slice(0, -1) !== claim);
      const loser = caught ? last : i;
      result =
        players[loser] + " takes the pile · " + pile.slice(-count).join(" ");
      hands[loser].push(...pile);
      turn = caught ? i : last;
      resetPile();
    } else if (turn === i && a === "pass" && last >= 0) {
      passes++;
      turn = next(turn);
      if (passes === players.length - 1) {
        turn = next(last);
        resetPile();
        result = "Pile cleared.";
      }
    } else if (turn === i && a === "play") {
      const cards = hands[i].filter((_, x) => f["c" + x]);
      if (!cards.length) return;
      claim ||= ranks[num("rank", 12)];
      hands[i] = hands[i].filter((_, x) => !f["c" + x]);
      pile.push(...cards);
      last = i;
      count = cards.length;
      passes = 0;
      turn = next(i);
      result = "";
    } else return;
    const win = hands.findIndex((h) => !h.length);
    if (win >= 0 && (last !== win || passes === players.length - 1)) {
      result += players[win] + " wins!";
      phase = "done";
    }
  } else if (!i && a === "more" && (mode === 4 || phase === "break"))
    newRound();
  else if ((mode === 1 || mode === 3) && phase === "playing") {
    const t = teams[i];
    if (!i && a === "finish") finish();
    else if (
      a === "guess" &&
      typeof f.guess === "string" &&
      normalize(f.guess)
    ) {
      if (mode === 1) {
        if (t === turn || normalize(f.guess) !== normalize(answer)) {
          if (!i) error("Try again");
          return;
        }
        finish(t);
      } else if (!answers[t]) {
        answers[t] = f.guess;
        if (teams.every((x) => answers[x])) finish();
        else {
          ids()
            .filter((x) => teams[x] === t)
            .forEach((x) => {
              if (!x) show(screen(0));
              else if (links[x].readyState === "open")
                links[x].send(JSON.stringify({ html: screen(x), end }));
            });
          return;
        }
      }
    } else return;
  } else return;
  sync();
}
function expire() {
  if (mode === 0) act(0, "skip");
  else {
    finish();
    sync();
  }
}
setInterval(() => {
  if (!end) return;
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const clock = document.querySelector("time");
  if (clock)
    clock.textContent =
      Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  if (!left && !guest) {
    end = 0;
    expire();
  }
}, 250);

const peers = new Set<RTCPeerConnection>();
let pending: RTCPeerConnection,
  stream: MediaStream | undefined,
  joining = false,
  myName = "";
function stopCamera() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = undefined;
}
function connect() {
  const pc = new RTCPeerConnection({ iceServers: [] });
  peers.add(pc);
  pending = pc;
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "failed")
      error("Connection failed. Use the same Wi-Fi without client isolation.");
  };
  return pc;
}
async function describe(pc: RTCPeerConnection) {
  await pc.setLocalDescription();
  if (pc.iceGatheringState !== "complete")
    await new Promise<void>((resolve) => {
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === "complete") resolve();
      };
      setTimeout(resolve, 4000);
    });
  const data = btoa(pc.localDescription!.sdp);
  const canvas = view.querySelector("canvas");
  if (!canvas || pc !== pending) return;
  view.querySelector<HTMLTextAreaElement>("#out")!.value = data;
  await QR.toCanvas(canvas, data, { width: 850, errorCorrectionLevel: "L" });
}
const output =
  "<canvas></canvas><details><summary>Copy connection text instead</summary><textarea id=out readonly></textarea>" +
  button("Copy", "copy") +
  "</details>";
const input =
  button("Scan QR", "scan") +
  "<video playsinline muted hidden></video><details><summary>Paste connection text instead</summary><textarea id=in></textarea>" +
  button("Connect", "paste") +
  "</details>";
async function invite() {
  const pc = connect(),
    channel = pc.createDataChannel("party");
  show(
    "<h1>Add one guest</h1><p>Room code · " +
      code +
      "</p>Guest scans this first." +
      output +
      "<p>Then scan their reply here.</p>" +
      input +
      button("Cancel", "cancel", true),
  );
  let id = -1;
  channel.onmessage = (e) => {
    try {
      if (typeof e.data !== "string" || e.data.length > 8192) return;
      const { name, key, a, f } = JSON.parse(e.data);
      if (id < 0) {
        if (
          pc !== pending ||
          mode !== -1 ||
          key !== code ||
          !valid(name) ||
          players.includes(name) ||
          players.length >= 24
        ) {
          channel.send("denied");
          return;
        }
        id = players.push(name) - 1;
        links[id] = channel;
        stopCamera();
        sync();
      } else if (typeof a === "string" && f && typeof f === "object")
        act(id, a, f);
    } catch {}
  };
  channel.onclose = () => {
    if (id >= 0)
      error(players[id] + " disconnected. Start a fresh room to reseat them.");
  };
  await describe(pc);
}
function valid(s: unknown) {
  return (
    typeof s === "string" && /^[\p{L}\p{M}\d ._-]{1,20}$/u.test(s) && !!s.trim()
  );
}
function receive(html: string) {
  // Treat even a manually paired host as untrusted.
  const template = document.createElement("template");
  template.innerHTML = html;
  for (const el of template.content.querySelectorAll("*")) {
    if (
      !"H1 H2 ARTICLE P SMALL BUTTON SECTION B DETAILS SUMMARY FORM LABEL SELECT OPTION INPUT TIME HR BR"
        .split(" ")
        .includes(el.tagName)
    )
      throw Error("Unexpected room data");
    for (const attr of Array.from(el.attributes)) {
      if (attr.name === "style" && /^--c:#[a-f0-9]{6}$/.test(attr.value))
        continue;
      if (
        !"class name value type hidden required maxlength autocomplete aria-label"
          .split(" ")
          .includes(attr.name)
      )
        el.removeAttribute(attr.name);
    }
  }
  view.replaceChildren(template.content);
  error("");
}
async function accept(data: string) {
  stopCamera();
  const sdp = atob(data.trim());
  if (!joining) {
    await pending.setRemoteDescription({ type: "answer", sdp });
    error("Connecting…");
    return;
  }
  const pc = connect();
  pc.ondatachannel = (e) => {
    guest = e.channel;
    guest.onclose = () =>
      error("Host disconnected. Reload to join a new room.");
    guest.onmessage = (event) => {
      if (event.data === "denied") {
        error("Check room code and use a unique name. Reload to try again.");
        return;
      }
      const state = JSON.parse(event.data);
      end = state.end;
      receive(state.html);
    };
    const hello = () =>
      e.channel.send(JSON.stringify({ key: code, name: myName }));
    if (guest.readyState === "open") hello();
    else guest.onopen = hello;
  };
  await pc.setRemoteDescription({ type: "offer", sdp });
  show(
    "<h1>Show the host</h1>Have the host scan this reply. Keep this page open." +
      output,
  );
  await describe(pc);
}
async function scan() {
  stopCamera();
  const video = view.querySelector("video")!;
  stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } },
  });
  video.hidden = false;
  video.srcObject = stream;
  await video.play();
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const timer = setInterval(() => {
    if (!stream || !video.isConnected || video.srcObject !== stream) {
      clearInterval(timer);
      return;
    }
    const { width: w, height: h } = canvas;
    ctx.drawImage(video, 0, 0);
    const qr = decode(ctx.getImageData(0, 0, w, h).data, w, h);
    if (qr) {
      clearInterval(timer);
      video.hidden = true;
      accept(qr.data).catch(error);
    }
  }, 220);
}
async function dispatch(b: HTMLButtonElement) {
  const a = b.value,
    f = b.form ? (Object.fromEntries(new FormData(b.form)) as Fields) : {};
  if (a === "reveal") {
    b.nextElementSibling!.toggleAttribute("hidden");
    return;
  }
  if (a === "copy")
    return navigator.clipboard.writeText(
      view.querySelector<HTMLTextAreaElement>("#out")!.value,
    );
  if (a === "scan") return scan();
  if (a === "paste")
    return accept(view.querySelector<HTMLTextAreaElement>("#in")!.value);
  if (a === "cancel") {
    pending.close();
    stopCamera();
    sync();
    return;
  }
  if (a === "invite") return invite();
  if (a === "replay" && clip) return playClip();
  if (a === "start" && mode === 3) {
    const file =
      view.querySelector<HTMLInputElement>("input[type=file]")?.files?.[0];
    if (file) {
      if (!normalize(f.song)) return error("Enter the song title.");
      clipURL = URL.createObjectURL(file);
      clip = new Audio(clipURL);
      answer = f.song.trim();
      f.level = "0";
    }
  }
  if (a === "host" || a === "join") {
    myName = f.name.trim();
    if (!valid(myName))
      return error("Use a short name with letters, spaces or numbers.");
    navigator.wakeLock?.request("screen").catch(() => {});
    if (a === "host") {
      code = String(
        100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000),
      );
      players.push(myName);
      sync();
    } else {
      joining = true;
      code = f.key.trim();
      if (!/^\d{6}$/.test(code)) return error("Enter the six-digit room code.");
      show("<h1>Pair phones</h1>Scan the host’s invite." + input);
    }
    return;
  }
  if (guest) {
    if (a.startsWith("game")) {
      error("Ask the host to open " + titles[+a.slice(4)] + ".");
      return;
    }
    guest.send(JSON.stringify({ a, f }));
    if (a === "guess" || a.startsWith("pick")) error("Sent");
  } else act(0, a, f);
}
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest("button");
  if (!b) return;
  e.preventDefault();
  if (!b.form || b.form.reportValidity()) dispatch(b).catch(error);
});
document.addEventListener("submit", (e) => e.preventDefault());
show(
  "<h1>Game night.<br>One room.</h1><p>Join the same Wi-Fi. Pair once per guest, then switch games together. Keep the host screen awake. Refreshing ends your session.</p><article>" +
    form(
      '<label>Display name<input required name=name maxlength=20 placeholder="Your nickname"></label>' +
        button("Host a room", "host") +
        '<hr><label>Room code<input name=key inputmode=numeric maxlength=6 placeholder="6 digits"></label>' +
        button("Join with host QR", "join", true),
    ) +
    "</article><section>" +
    titles
      .map(
        (s, i) => "<article>" + s + "<small>" + notes[i] + "</small></article>",
      )
      .join("") +
    "</section>",
);
