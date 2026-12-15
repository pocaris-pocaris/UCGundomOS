// 人生モードAI（v24追加）: AI代行 / AI参謀 / 上司・同僚NPCのAI強化。
// 既存の人生モード行動関数（DA/UA/FA/ig/EA/TA/zA/LA/AA/PA/eg/wA/H1）と
// 月次処理（rg/JU）をそのまま利用し、判断層だけをここに集約する。
// 追加状態はすべて life 配下の任意フィールドで、za() 経由の遅延初期化により
// v23以前のセーブでもそのまま読み込める（未設定なら既定値で補完される）。

/** AI代行の方針。career=出世街道 / ace=エース街道 / free=自由人。 */
type V24AiPolicy = "career" | "ace" | "free";

/** 上司AIの性格。strict=厳格 / gentle=温厚 / ambitious=野心家 / steady=実務家。 */
type V24BossTraitId = "strict" | "gentle" | "ambitious" | "steady";

/** 参謀の提示する行動プラン。v24ExecAdvice が実行動へ変換する。 */
interface V24Advice {
  kind: string;      // accept/task/sortie/move/train/rest/meet/gift/social/research/equip/confinement/enlist
  arg: any;          // 司令ID・拠点ID・訓練ID・人物ID・前線キー等
  label: string;     // 表示名
  reason: string;    // 理由（参謀の口調つき）
  score: number;
}

interface V24BossTraitInfo { id: V24BossTraitId; label: string; desc: string; name: string }

const V24_BOSS_TRAITS: Record<V24BossTraitId, { label: string; desc: string }> = {
  strict: { label: "厳格", desc: "期限は短いが達成の評価は大きく、失敗の減点も重い。贈り物は効きにくい。" },
  gentle: { label: "温厚", desc: "猶予は長く、失敗の減点も軽い。贈り物がよく効く。" },
  ambitious: { label: "野心家", desc: "危険な司令が多く報奨は大きい。失敗すると信頼を大きく失う。豪華な贈り物を好む。" },
  steady: { label: "実務家", desc: "司令も評価も標準的。着実な達成が信頼につながる。" },
};

const V24_POLICY_LABELS: Record<V24AiPolicy, string> = {
  career: "出世街道", ace: "エース街道", free: "自由人",
};

/** life 配下のAI関連フィールドを遅延初期化する（za() から呼ばれる）。 */
function v24InitFields(L: any): void {
  if (!L) return;
  if (L.aiLog === void 0) L.aiLog = [];
  if (L.aiPolicy === void 0) L.aiPolicy = "career";
  if (L.aiFull === void 0) L.aiFull = false;
  if (L.aiCore === void 0) L.aiCore = false;
  if (L.peers === void 0) L.peers = null;
  if (L.peerRank === void 0) L.peerRank = null;
  if (L.rivalId === void 0) L.rivalId = null;
}

/** AI思考ログへ1件積む（新しいものが先頭、上限60件）。 */
function v24Log(e: any, text: string): void {
  const L = e.life; if (!L) return;
  v24InitFields(L);
  L.aiLog.unshift({ date: ct(e.year, e.month), text });
  if (L.aiLog.length > 60) L.aiLog.length = 60;
}

// ---------------- 上司AI ----------------

/** 人物定義から上司の性格を決める（決定的：同じ人物は常に同じ性格）。 */
function v24BossTraitOf(person: any): V24BossTraitId {
  if (!person) return "steady";
  if ((person.ambition ?? 50) >= 68) return "ambitious";
  if ((person.stats?.[0] ?? 50) >= 74) return "strict";
  if ((person.loyalty ?? 70) >= 80) return "gentle";
  return "steady";
}

/** 現在の上司の性格情報（上司不在なら null）。 */
function v24BossTrait(e: any): V24BossTraitInfo | null {
  const sup = Ku(e);
  if (!sup) return null;
  const id = v24BossTraitOf(sup);
  return { id, label: V24_BOSS_TRAITS[id].label, desc: V24_BOSS_TRAITS[id].desc, name: sup.name };
}

/** 司令発行時に上司の性格を反映する（XU から呼ばれる）。 */
function v24ApplyBossToDirective(e: any, sup: any, m: any): void {
  const t = v24BossTraitOf(sup);
  if (t === "strict") {
    m.monthsLeft = Math.max(1, m.monthsLeft - 1);
    m.repReward += 3;
    m.detail += "（厳格な上司：期限は短いが、達成時の評価は大きい）";
  } else if (t === "gentle") {
    m.monthsLeft += 1;
    m.detail += "（温厚な上司：猶予は長めだ）";
  } else if (t === "ambitious") {
    m.reward = Math.round(m.reward * 1.4);
    m.meritReward += 2;
    m.detail += "（野心家の上司：危険な仕事ほど報奨が大きい）";
  }
}

/** 司令の期限切れペナルティ（上司の性格で変わる）。 */
function v24BossPenalty(e: any): { rep: number; trust: number } {
  const sup = Ku(e);
  const t = sup ? v24BossTraitOf(sup) : "steady";
  if (t === "strict") return { rep: -5, trust: -5 };
  if (t === "gentle") return { rep: -1, trust: -1 };
  if (t === "ambitious") return { rep: -3, trust: -6 };
  return { rep: -3, trust: -3 };
}

/** 贈り物への信頼反応（上司の性格と贈り物の格で変わる）。 */
function v24GiftTrust(e: any, gift: any): number {
  const sup = Ku(e);
  const t = sup ? v24BossTraitOf(sup) : "steady";
  const mult = t === "strict" ? 0.5 : t === "gentle" ? 1.5 : t === "ambitious" ? (gift.id === "grand" ? 1.3 : 0.6) : 1;
  return Math.round(gift.trust * mult);
}

/** 司令達成時の信頼ボーナス補正（上司の性格）。 */
function v24BossSuccessTrust(e: any): number {
  const sup = Ku(e);
  if (!sup) return 0;
  const t = v24BossTraitOf(sup);
  return t === "ambitious" ? 2 : t === "strict" ? 1 : 0;
}

// ---------------- 同僚AI ----------------

/** 同僚の「評価スコア」。上司選出に使う bA と同じ土俵に撃墜数を加味する。 */
function v24PeerScore(e: any, id: string): number {
  const d = at.find((p: any) => p.id === id);
  if (!d) return 0;
  const kills = e.pilotRides?.[id]?.kills ?? 0;
  return Math.round(bA(d) + kills * 3);
}

/**
 * 同僚AIの月次処理（rg から JU の直前に呼ばれる）。
 * 同じ勢力の現役パイロットを「同期」とみなし、前月スナップショットと比較して
 * 戦死・行方不明・転属・台頭・追い越し（ライバル化）を月次レポートへ載せる。
 * プレイヤーの同期ランキングも毎月更新する。乱数は使わない（世界側の結果を読むだけ）。
 */
function v24PeersMonthly(e: any): void {
  const L = e.life;
  if (!L || L.status === "dead" || L.status === "ended") return;
  v24InitFields(L);
  const fid = Nn(e);
  if (L.ronin || fid === "neutral" || !e.factions[fid]) { L.peers = null; L.peerRank = null; return; }
  const prev: Record<string, any> | null = L.peers;
  const prevRank: any = L.peerRank;
  const peers = at.filter((p: any) => {
    if (p.id === L.pilotId) return false;
    const s = e.pilots[p.id];
    return s && s.alive && s.status === "現役" && s.faction === fid;
  });
  const cur: Record<string, any> = {};
  for (const p of peers) cur[p.id] = { score: v24PeerScore(e, p.id), faction: fid, status: "現役" };
  const myScore = Math.round(L.merit + (L.reputation ?? 30) + ff(e) * 3 + L.rank * 15);
  const rank = peers.filter((p: any) => cur[p.id].score > myScore).length + 1;
  const total = peers.length + 1;
  const top = [...peers].sort((a: any, b: any) => cur[b.id].score - cur[a.id].score).slice(0, 3).map((p: any) => p.name);
  L.peerRank = { rank, total, top, myScore, date: ct(e.year, e.month) };
  if (prev) {
    const notes: string[] = [];
    for (const id of Object.keys(prev)) {
      const nowS = e.pilots[id];
      const def = at.find((p: any) => p.id === id);
      if (!def || !nowS) continue;
      if (!nowS.alive) { notes.push(`同僚の${def.name}が戦死した。同期の灯がまた一つ消えた。`); continue; }
      if (nowS.status === "行方不明") { notes.push(`同僚の${def.name}が行方不明になった。`); continue; }
      if (cur[id] && (prevRank?.myScore ?? 0) >= (prev[id]?.score ?? 0) && cur[id].score > myScore) {
        notes.push(`同僚の${def.name}が評価であなたを追い越した。ライバルの出現だ。`);
        L.rivalId = id;
        continue;
      }
      if (cur[id] && cur[id].score - (prev[id]?.score ?? 0) >= 28) {
        notes.push(`同僚の${def.name}が頭角を現し、大きく評価を上げた（昇進と見られる）。`);
        continue;
      }
      if (!cur[id] && nowS.alive && nowS.faction !== fid) {
        notes.push(`同僚の${def.name}が${Y(nowS.faction).short}へ転属した。`);
        continue;
      }
    }
    for (const n of notes.slice(0, 2)) eo(e, n);
  }
  eo(e, `同期ランキング：${total}人中${rank}位${top.length ? `（首位は${top[0]}）` : ""}。`);
  L.peers = cur;
}

// ---------------- AI参謀 ----------------

/** 参謀の声色。主人公の性格（能力・野心）で口調と名乗りが変わる。 */
function v24AdvisorVoice(e: any): { style: string; pre: string; who: string } {
  const def = en(e);
  const st = def.stats ?? [];
  if ((st[9] ?? 0) >= 70) return { style: "nt", pre: "感応が告げている——", who: "参謀（NT感応型）" };
  if ((st[7] ?? 0) >= 70) return { style: "intel", pre: "情勢を数値で読むなら——", who: "参謀（分析型）" };
  if ((def.ambition ?? 50) >= 70) return { style: "amb", pre: "出世のためには——", who: "参謀（野心型）" };
  if ((st[0] ?? 0) >= 70) return { style: "cmd", pre: "迷うな。", who: "参謀（断行型）" };
  return { style: "steady", pre: "堅実に行こう。", who: "参謀（実務型）" };
}

/** 前線を選ぶ。司令の対象方面を優先し、次に現在地発・勝率順。 */
function v24PickFront(e: any, directive: any): { key: string; front: any } | null {
  const fronts = X1(e);
  if (!fronts.length) return null;
  let f = directive?.targetId ? fronts.find((x: any) => x.toId === directive.targetId) : null;
  if (!f) f = fronts[0];
  return { key: `${f.fromId}|${f.toId}`, front: f };
}

/** 除隊者が任官すべき勢力（現在地の支配勢力、なければ最強勢力）。 */
function v24BestFactionToJoin(e: any): string | null {
  const L = e.life;
  const owner = e.territories[L.locationId]?.owner;
  if (owner && owner !== "neutral" && e.factions[owner]?.alive) return owner;
  const alive = Object.keys(e.factions).filter((f: string) => f !== "neutral" && e.factions[f]?.alive);
  if (!alive.length) return null;
  return alive.sort((a: string, b: string) => gi(e, b) - gi(e, a))[0];
}

/**
 * AI参謀：今月のおすすめ行動を1つ、理由付きで返す。
 * 方針（policy）で候補の重みが変わる。手動時はワンタップ実行、AI代行時は判断中核。
 */
function v24Advise(e: any, policy?: string): V24Advice | null {
  const L = e.life;
  if (!L) return null;
  za(e);
  const P = (policy || L.aiPolicy || "career") as V24AiPolicy;
  const voice = v24AdvisorVoice(e);
  const cands: V24Advice[] = [];
  const add = (score: number, kind: string, arg: any, label: string, reason: string) =>
    cands.push({ score, kind, arg, label, reason: voice.pre + reason });
  const myPilot = e.pilots[L.pilotId];
  const fatigue = myPilot?.fatigue ?? 0;

  if (L.confinement) {
    const acts = vf(e);
    if (acts.length) {
      const c = L.confinement;
      let pick = acts[0];
      if (c.kind === "hospital") pick = acts.find((a: any) => a.id === (L.health < 75 ? "treat" : "rehab")) ?? acts[0];
      else if (c.kind === "captive") pick = acts.find((a: any) => a.id === ((c.bonus >= 0.2 || c.monthsLeft <= 1) ? "escape" : (c.intel < 2 ? "intel" : "observe"))) ?? acts[0];
      else pick = acts.find((a: any) => a.id === ((c.bonus >= 0.24 || c.monthsLeft <= 1) ? "return" : (L.monthsLived % 2 ? "lielow" : "signal"))) ?? acts[0];
      add(100, "confinement", pick.id, pick.label, `${Q0[c.kind] ?? "拘束"}の身でも、生き延びる手はある。`);
    }
  } else if (L.status === "active" || L.status === "leader") {
    const dirs = SA(e).filter((d: any) => d.status === "active");
    for (const d of dirs) {
      const urgent = d.monthsLeft <= 1 ? 10 : 0;
      if (d.kind === "escort" || d.kind === "test" || d.kind === "recon") {
        add(88 + urgent, "task", d.id, "任務に出る", `司令「${d.title}」は${d.monthsLeft <= 1 ? "期限が迫っている。今月中に" : "余裕のあるうちに"}片付ける。`);
      } else if (d.kind === "sortie" || d.kind === "ace") {
        const fr = v24PickFront(e, d);
        if (fr) add(86 + urgent, "sortie", fr.key, "出撃する", `司令「${d.title}」に応え、前線で戦果を挙げる。`);
      } else if (d.kind === "station") {
        if (d.targetId && d.targetId !== L.locationId) add(86 + urgent, "move", d.targetId, "移動する", `司令「${d.title}」の駐留先へ向かう。`);
      } else if (d.kind === "train") {
        add(84 + urgent, "train", d.trainGroup || "shoot", "訓練する", `司令「${d.title}」の鍛錬をこなす。`);
      }
    }
    if (myPilot?.wounded) add(87, "rest", null, "休養する", "負傷している。まず癒やすのが先だ。");
    if (fatigue >= 72 || L.health <= 32) add(P === "ace" ? 70 : 85, "rest", null, "休養する", `疲労${Math.round(fatigue)}・健康${Math.round(L.health)}。倒れては元も子もない。`);
    if (L.ronin) {
      const best = v24BestFactionToJoin(e);
      if (best) add(P === "free" ? 40 : 92, "enlist", best, "任官する", "除隊者のままでは司令も月給もない。任官して地歩を築く。");
    }
    if (!L.ronin && L.rank < 7) {
      const thr = P1[L.rank + 1];
      const proj = L.merit + (L.reputation ?? 30) * 0.3 + (L.directiveStreak ?? 0) * 2;
      if (Number.isFinite(thr) && proj >= thr - 14) {
        const sup = Ku(e);
        if (sup && xA(e) < 45) add(P === "career" ? 90 : 78, "meet", null, "上司に会う", "昇進圏内に入った。上司の覚えを確かにする。");
        if (sup && _A(e) >= 230) add(P === "career" ? 84 : 72, "gift", "mid", "贈り物をする", "昇進圏内。心付けで信頼を固める。");
      }
    }
    const fr2 = v24PickFront(e, null);
    if (fr2 && fatigue < 58 && !myPilot?.wounded) {
      const base = P === "ace" ? 76 : P === "career" ? 34 : 8;
      if (base > 10) add(base, "sortie", fr2.key, "出撃する", P === "ace" ? "戦場こそ本懐。撃墜を重ねて名を上げる。" : "前線で戦果を挙げ、名を売る。");
    }
    const nx = gf[(L.equipLevel ?? 0) + 1];
    if (nx && _A(e) >= nx.cost + 160) add(P === "free" ? 74 : 58, "equip", null, "装備を更新する", `所持金に余裕がある。${nx.label}へ更新して戦力を底上げする。`);
    const here = ft(L.locationId);
    if (here && here.ind >= 45) add(P === "free" ? 62 : 50, "research", null, "研究・整備", "設備の整った拠点にいる。技術を磨き、勢力にも貢献する。");
    const ppl = ng(e);
    if (ppl.length) {
      const tgt = ppl.find((p: any) => (L.relations[p.id] ?? 0) < 70) ?? ppl[0];
      add(P === "free" ? 72 : 52, "social", tgt.id, "人脈を広げる", `${tgt.name}との関係を深める。人脈は乱世の通貨だ。`);
    }
    if (L.ops?.stage === "ready") {
      add(93, "assass-exec", null, "暗殺を実行する", "潜入準備は整った。標的を仕留める好機だ。");
    } else if (!L.ops && P === "free") {
      const tg = v25AssassTargets(e).filter((x: any) => x.ok).sort((a: any, b: any) => b.chance - a.chance)[0];
      if (tg) add(58, "assass-prep", tg.targetId, "潜入準備を始める", `自由人の道は裏側にも通じる。${tg.name}への潜入（成功見込み約${tg.chance}%）を検討する価値がある。`);
    }
    const st = Or(e);
    let wi = 0;
    for (let i = 0; i < 10; i++) if ((st[i] ?? 50) < (st[wi] ?? 50)) wi = i;
    const grp = Zu.find((z: any) => z.stats.some((s: any) => s[0] === wi)) ?? Zu[0];
    add(P === "ace" && wi <= 3 ? 60 : 44, "train", grp.id, "訓練する", `${Ya[wi] ?? "能力"}が伸びしろだ。地道に鍛える。`);
    add(5, "rest", null, "休養する", "無理のない範囲で英気を養う。");
  }
  if (!cands.length) return null;
  cands.sort((a, b) => b.score - a.score);
  return cands[0];
}

/** 参謀プランを実行動へ変換して実行する（既存の行動関数をそのまま使う）。 */
function v24ExecAdvice(e: any, rec: V24Advice): string {
  if (!rec) return "参謀に提案がない。";
  switch (rec.kind) {
    case "task": return wA(e, rec.arg);
    case "sortie": {
      const fr = X1(e).find((f: any) => `${f.fromId}|${f.toId}` === rec.arg);
      return fr ? DA(e, fr) : "前線が見つからない。情勢が変わったようだ。";
    }
    case "move": return FA(e, rec.arg);
    case "train": return UA(e, rec.arg);
    case "rest": return ig(e);
    case "meet": return EA(e);
    case "gift": return TA(e, rec.arg);
    case "social": return zA(e, rec.arg);
    case "research": return LA(e);
    case "equip": return AA(e);
    case "confinement": return eg(e, rec.arg);
    case "enlist": return PA(e, rec.arg);
    case "assass-prep": return v25StartPrep(e, rec.arg);
    case "assass-exec": return v25ExecuteAssass(e);
    default: return "その行動は実行できない。";
  }
}

// ---------------- AI代行 ----------------

/**
 * AI代行が自動で判断してよい範囲を超えた「重大分岐」があれば、その理由を返す。
 * 該当すれば AI代行は自動停止し、選択をプレイヤーへ返す。
 * 後継者選択（主人公の死去・引退・終了）は最上位のハードストップで、
 * 完全委任・根幹分岐委任の設定にかかわらず必ず停止する（v27）。
 */
function v24AiBlocked(e: any): string | null {
  const L = e.life;
  if (!L) return "人生モードではない。";
  if (L.status === "dead" || L.status === "retired" || L.status === "ended") {
    // v27: 後継者選択は委任設定（aiFull/aiCore）より上位のハードストップ。理由には前任の死因・日時・場所を含める。
    const when = L.deathDate ? `${L.deathDate}` : "";
    const where = L.deathPlace ? `、${L.deathPlace}にて` : "";
    const what = L.status === "dead" ? `死去した（死因：${L.deathCause ?? "不明"}）` : L.status === "retired" ? `引退した（${L.deathCause ?? "引退"}）` : "人生が一区切りを迎えた";
    return `後継者選択のため停止した。${en(e).name}は${when}${where}${what}。後継者の選択はAIの委任対象外であり、いかなる委任設定でも自動では選ばない。あなた自身に委ねられる。`;
  }
  const core = !!L.aiCore;
  if (L.pendingFate) return core ? null : "運命の選択（重大分岐）のためAI代行を自動停止した。選択はあなた自身に委ねられる。";
  if (L.pendingReturn) return core ? null : "帰還の進路選択（重大分岐）のためAI代行を自動停止した。";
  if (L.pendingPersonal) return L.aiFull ? null : "個人的な出来事への対応のためAI代行を自動停止した。";
  if (e.successionPending) return core ? null : "後継勢力の選択のためAI代行を自動停止した。";
  const inv = to(e);
  if (inv && inv.level !== "news") return core ? null : "歴史イベントへの関与（重大分岐）のためAI代行を自動停止した。";
  return null;
}

/** 個人的な出来事へのAIの選択（方針別）。完全委任ONのときだけ使う。 */
function v25PickPersonalChoice(e: any, ev: any): string {
  const L = e.life;
  const P = (L.aiPolicy || "career") as V24AiPolicy;
  const table: Record<string, Record<V24AiPolicy, string>> = {
    old_friend: { career: "train", ace: "train", free: "drink" },
    scout: { career: "refuse", ace: "listen", free: "listen" },
    mentor: { career: "propose", ace: "steady", free: "steady" },
    rival: { career: "respect", ace: "compete", free: "respect" },
    accident: { career: "rest", ace: "rest", free: "rest" },
    illness: { career: "rest", ace: "rest", free: "rest" },
    rescue: { career: "save", ace: "save", free: "leave" },
    family: { career: "work", ace: "work", free: "together" },
    honor: { career: "accept", ace: "accept", free: "accept" },
    purge: { career: "plead", ace: "plead", free: "flee" },
  };
  const want = table[ev.id]?.[P];
  if (want && ev.choices.some((c: any) => c.id === want)) return want;
  return ev.choices[0]?.id;
}

/**
 * 完全委任の解決層：委任範囲内の未決分岐をAIが1件処理する。処理したら true。
 * 個人的な出来事は aiFull、運命・帰還・歴史の根幹分岐は aiCore が必要。
 * ただし後継者選択だけは例外：主人公の死去・引退・終了後は aiFull/aiCore の
 * 設定にかかわらず一切処理しない（v27 ハードストップ、委任対象から恒久除外）。
 */
function v25AiResolvePending(e: any): boolean {
  const L = e.life;
  if (!L) return false;
  if (L.status === "dead" || L.status === "retired" || L.status === "ended") return false;
  if (L.pendingPersonal && L.aiFull) {
    const ev = L.pendingPersonal;
    const choice = v25PickPersonalChoice(e, ev);
    const th = `AI代行（完全委任）：個人的な出来事「${ev.title}」で「${ev.choices.find((c: any) => c.id === choice)?.label ?? choice}」を選んだ（${V24_POLICY_LABELS[(L.aiPolicy || "career") as V24AiPolicy]}の方針）。`;
    ag(e, choice);
    v24Log(e, th);
    return true;
  }
  if (!L.aiCore) return false;
  if (L.pendingFate) {
    const P = (L.aiPolicy || "career") as V24AiPolicy;
    const fate = P === "free" ? "hide" : "rejoin";
    const th = `AI代行（完全委任・根幹）：運命の選択で「${fate === "hide" ? "潜伏" : "合流して復帰"}」を選んだ（${V24_POLICY_LABELS[P]}の方針）。`;
    K0(e, fate); v24Log(e, th);
    return true;
  }
  if (L.pendingReturn) {
    const P = (L.aiPolicy || "career") as V24AiPolicy;
    const th = `AI代行（完全委任・根幹）：帰還の進路で「${P === "free" ? "除隊者として再出発" : "古巣へ復帰"}」を選んだ。`;
    J0(e, P === "free" ? "ronin" : "rejoin"); v24Log(e, th);
    return true;
  }
  if (e.successionPending) {
    const th = "AI代行（完全委任・根幹）：後継勢力への引き継ぎを自動で受け入れた。";
    Y4(e); v24Log(e, th);
    return true;
  }
  const inv = to(e);
  if (inv && inv.level !== "news") {
    const ev = Di.find((d: any) => d.id === inv.eventId);
    if (inv.level === "decider" && ev) { _f(e, ev.choices[0].id); v24Log(e, `AI代行（完全委任・根幹）：歴史イベント「${ev.title}」の決断を代行した。`); return true; }
    if (inv.level === "participant") { ed(e, "duty"); v24Log(e, "AI代行（完全委任・根幹）：歴史イベントで任務を全うした。"); return true; }
  }
  return false;
}

/**
 * AI代行の「行動フェイズ」：司令受諾＋参謀ロジックで今月の行動を使い切る。
 * 月送りはしない（UI側は v24AiStep、監査側は rg と組み合わせて使う）。
 */
function v24AiActions(e: any): string[] {
  const L = e.life;
  const thoughts: string[] = [];
  if (!L) return thoughts;
  za(e);
  for (let g = 0; g < 3; g++) { if (!v25AiResolvePending(e)) break; }
  for (const d of [...SA(e)]) {
    if (d.status === "offered") {
      H1(e, d.id, true);
      const th = `AI代行：司令「${d.title}」を受諾した（${V24_POLICY_LABELS[(L.aiPolicy || "career") as V24AiPolicy]}の方針）。`;
      thoughts.push(th); v24Log(e, th);
    }
  }
  let guard = 0;
  while ((L.actionsLeft ?? 0) > 0 && guard++ < 5) {
    if (v24AiBlocked(e)) break;
    const rec = v24Advise(e, L.aiPolicy);
    if (!rec) break;
    const before = L.actionsLeft;
    v24ExecAdvice(e, rec);
    const th = `AI代行：${rec.label}——${rec.reason}`;
    thoughts.push(th); v24Log(e, th);
    if (L.actionsLeft >= before) break; // 行動が消費されなかった（失敗）→同月内の無限ループ防止
  }
  return thoughts;
}

/** 後継者選択による停止なら、AI思考ログにもその旨を残す（v27）。 */
function v27LogSuccessorStop(e: any, reason: string): void {
  if (reason.includes("後継者選択のため停止"))
    v24Log(e, "AI代行：後継者選択のため停止した。後継者はAIが自動では選ばない——プレイヤーの選択を待つ。");
}

/** AI代行の1か月ステップ（行動フェイズ＋月送り）。重大分岐では停止して返す。 */
function v24AiStep(e: any): { stopped: boolean; reason: string; summary: string } {
  for (let g = 0; g < 3; g++) { if (!v25AiResolvePending(e)) break; }
  const blocked = v24AiBlocked(e);
  if (blocked) { v27LogSuccessorStop(e, blocked); return { stopped: true, reason: blocked, summary: blocked }; }
  const thoughts = v24AiActions(e);
  rg(e);
  const last = thoughts[thoughts.length - 1] ?? "AI代行：世界を見守った。";
  const after = v24AiBlocked(e);
  if (after) { v27LogSuccessorStop(e, after); return { stopped: true, reason: after, summary: `${last} —— ${after}` }; }
  return { stopped: false, reason: "", summary: last };
}
