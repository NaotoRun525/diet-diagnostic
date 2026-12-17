import React, { useState, useEffect } from "react";
import { initAnalytics, track } from "./analytics";

const questions = [
  {
    id: 1,
    text: "ダイエットを始めるとき、最初にやることは何ですか？",
    hint: "方法より先に、大切なことがあるかもしれません",
    options: [
      { label: "A", text: "食事制限をする", score: 0 },
      { label: "B", text: "運動を始める", score: 0 },
      { label: "C", text: "痩せた後にしたいことを考える", score: 3 },
      { label: "D", text: "特に決めていない", score: 0 },
    ],
  },
  {
    id: 2,
    text: "「半年後にどんな自分になりたいか」を今すぐ言葉にできますか？",
    hint: "半年後の自分を鮮明に想像してみてください",
    options: [
      { label: "A", text: "具体的に言葉にできる", score: 3 },
      { label: "B", text: "なんとなくはある", score: 1 },
      { label: "C", text: "あまり考えたことがない", score: 0 },
      { label: "D", text: "痩せられれば何でもいい", score: 0 },
    ],
  },
  {
    id: 3,
    text: "ダイエットに「いつまでに達成する」という期限を決めていますか？",
    hint: "期限があると、行動が自然と変わります",
    options: [
      { label: "A", text: "明確な期限がある", score: 3 },
      { label: "B", text: "なんとなく決めている", score: 1 },
      { label: "C", text: "決めていない", score: 0 },
      { label: "D", text: "考えたことがない", score: 0 },
    ],
  },
  {
    id: 4,
    text: "過去のダイエットが続かなかった理由は何だと思いますか？",
    hint: "続かないのは、あなたのせいじゃありません",
    options: [
      { label: "A", text: "意志が弱いから", score: 0 },
      { label: "B", text: "方法が合っていなかった", score: 1 },
      { label: "C", text: "忙しくて時間がなかった", score: 1 },
      { label: "D", text: "よくわからない", score: 0 },
    ],
  },
  {
    id: 5,
    text: "痩せた後の自分を具体的なシーンで想像できますか？",
    hint: "未来の自分を、リアルに描けていますか？",
    options: [
      { label: "A", text: "鮮明に想像できる", score: 3 },
      { label: "B", text: "なんとなくイメージはある", score: 1 },
      { label: "C", text: "あまりできない", score: 0 },
      { label: "D", text: "考えたことがない", score: 0 },
    ],
  },
];

const results = {
  1: {
    step: "STEP 1",
    title: "ゴールの明確化",
    desc: "「なぜ痩せたいか」「半年後どんな自分になりたいか」がまだ明確になっていません。この土台がないまま食事や運動を始めると、どんな方法でも続きません。",
    advice: "まず最初に「半年後の自分」を具体的に言葉にすることが、すべての出発点になります。",
    color: "#3A7BC8",
    bg: "#EEF5FC",
    emoji: "🎯",
  },
  2: {
    step: "STEP 2",
    title: "期限の設定",
    desc: "ゴールはあるのに「いつまでに」が決まっていません。期限のない目標は願望に変わってしまいます。",
    advice: "「半年後の〇月〇日までに」と具体的な期限を決めるだけで、行動が大きく変わります。",
    color: "#5A8A6A",
    bg: "#E8F3EC",
    emoji: "📅",
  },
  3: {
    step: "STEP 3",
    title: "やるべき順番の整理",
    desc: "ゴールも期限も決まっているのに、取り組む順番が間違っています。正しい順番でやるべきことを整えれば、今まで続かなかったことが続くようになります。",
    advice: "あと一歩です。正しい順番を知るだけで、同じあなたが別人のように変われます。",
    color: "#E8B84B",
    bg: "#FDF6E3",
    emoji: "✨",
  },
};

const NAVY = "#1A3A6B";
const GOLD = "#E8B84B";
const OPT_COLORS = ["#3A7BC8", "#5A8A6A", "#E8B84B", "#9B7DB8"];

const LINE_URL = "https://lin.ee/YruwsYg";

const styles = {
  app: {
    minHeight: "100vh",
    background: "#F8FBFF",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif",
    maxWidth: 480,
    margin: "0 auto",
  },
  header: {
    background: NAVY,
    padding: "14px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    background: GOLD,
    borderRadius: 20,
    padding: "4px 12px",
    fontSize: 11,
    fontWeight: 700,
    color: "#7A5A00",
  },
  section: {
    padding: "24px 20px",
  },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: 20,
    border: "0.5px solid #D0DCE8",
    marginBottom: 16,
  },
  btn: {
    width: "100%",
    border: "none",
    borderRadius: 12,
    padding: "15px",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s",
  },
};

export default function App() {
  const [screen, setScreen] = useState("top");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    initAnalytics();
    track("lp_view", { page: "top" });
  }, []);

  useEffect(() => {
    if (screen === "quiz") {
      track("diagnosis_question_view", { question_id: questions[current].id });
    }
    if (screen === "result") {
      track("diagnosis_result_view", { score, result_step: getStep(score) });
    }
  }, [screen, current]);

  const totalScore = answers.reduce((sum, a) => sum + a.score, 0);
  const getStep = (score) => {
    if (score <= 3) return 1;
    if (score <= 7) return 2;
    return 3;
  };

  const handleNext = () => {
    if (!selected) return;
    track("diagnosis_answer", { question_id: questions[current].id, answer_label: selected.label });
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      const finalScore = newAnswers.reduce((s, a) => s + a.score, 0);
      track("diagnosis_complete", { score: finalScore, result_step: getStep(finalScore) });
      setScreen("result");
    }
  };

  const handleRestart = () => {
    track("diagnosis_restart");
    setScreen("top");
    setCurrent(0);
    setAnswers([]);
    setSelected(null);
  };

  const q = questions[current];
  const result = results[getStep(answers.reduce((s, a) => s + a.score, 0))];
  const score = answers.reduce((s, a) => s + a.score, 0);

  return (
    <div style={styles.app}>

      {/* TOP */}
      {screen === "top" && (
        <>
          <div style={styles.header}>
            <div>
              <div style={{ color: "#C8D8E8", fontSize: 10, letterSpacing: 2 }}>LINE登録 無料特典 01</div>
              <div style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginTop: 2 }}>ダイエット順番診断</div>
            </div>
            <div style={styles.badge}>無料</div>
          </div>

          <div style={{ background: "#EEF5FC", padding: "32px 24px 24px", textAlign: "center", borderBottom: `3px solid ${GOLD}` }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🔍</div>
            <div style={{ fontSize: 11, color: "#7A8BAA", letterSpacing: 2, marginBottom: 8 }}>あなたの現状を診断します</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: NAVY, lineHeight: 1.4, marginBottom: 8 }}>
              あなたのダイエット<br />「順番」診断シート
            </div>
            <div style={{ fontSize: 13, color: "#5A8A6A", fontWeight: 600 }}>
              痩せないのは「順番」が原因だった。
            </div>
          </div>

          <div style={styles.section}>
            <div style={styles.card}>
              <div style={{ fontSize: 14, fontWeight: 700, color: NAVY, marginBottom: 12 }}>このシートについて</div>
              <div style={{ fontSize: 13, color: "#555", lineHeight: 1.8 }}>
                5つの質問に答えるだけで、あなたがダイエットで抜かしている
                <span style={{ color: NAVY, fontWeight: 700 }}>「正しい順番のSTEP」</span>
                がわかります。<br /><br />
                答えに正解・不正解はありません。直感で選んでください。
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {[["⏱️", "約3分"], ["📝", "5問のみ"], ["💌", "LINE不要"]].map(([e, t], i) => (
                <div key={i} style={{ flex: 1, background: "#fff", border: "0.5px solid #D0DCE8", borderRadius: 10, padding: "12px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{e}</div>
                  <div style={{ fontSize: 11, color: "#555" }}>{t}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "#FDF6E3", borderRadius: 10, padding: "12px 16px", marginBottom: 20, border: `1px solid ${GOLD}`, fontSize: 12, color: "#7A5A00", textAlign: "center" }}>
              コンテンツが増えたら診断も有料になる予定です。今のうちに無料でどうぞ。
            </div>

            <button
              onClick={() => { track("diagnosis_start"); setScreen("quiz"); }}
              style={{ ...styles.btn, background: NAVY, color: "#fff", boxShadow: `0 4px 0 #0D1F3A` }}
            >
              診断をはじめる →
            </button>

            <div style={{ textAlign: "center", marginTop: 12, fontSize: 11, color: "#999" }}>
              半年後の自分が、今の自分を見たら何と言うだろう。
            </div>
          </div>
        </>
      )}

      {/* QUIZ */}
      {screen === "quiz" && (
        <>
          <div style={{ background: NAVY, padding: "14px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>Q{current + 1} / {questions.length}</div>
              <div style={{ display: "flex", gap: 6 }}>
                {questions.map((_, i) => (
                  <div key={i} style={{
                    width: i === current ? 20 : 8, height: 8, borderRadius: 4,
                    background: i < current ? GOLD : i === current ? "#fff" : "#5A7AAA",
                    transition: "all 0.3s"
                  }} />
                ))}
              </div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 4, height: 4 }}>
              <div style={{ background: GOLD, height: 4, borderRadius: 4, width: `${(current / questions.length) * 100}%`, transition: "width 0.4s" }} />
            </div>
          </div>

          <div style={styles.section}>
            <div style={{ background: "#EEF5FC", borderRadius: 14, padding: "20px", marginBottom: 20, borderLeft: `4px solid ${NAVY}` }}>
              <div style={{ fontSize: 11, color: "#7A8BAA", letterSpacing: 1, marginBottom: 8 }}>Q{current + 1}</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: NAVY, lineHeight: 1.6, marginBottom: 10 }}>{q.text}</div>
              <div style={{ fontSize: 11, color: "#5A8A6A", fontStyle: "italic" }}>— {q.hint} —</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(opt)}
                  style={{
                    background: selected?.label === opt.label ? OPT_COLORS[i] : "#fff",
                    border: `2px solid ${selected?.label === opt.label ? OPT_COLORS[i] : "#D0DCE8"}`,
                    borderRadius: 12, padding: "14px 16px", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 14,
                    transition: "all 0.2s",
                    transform: selected?.label === opt.label ? "scale(1.02)" : "scale(1)",
                  }}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%",
                    background: selected?.label === opt.label ? "rgba(255,255,255,0.3)" : OPT_COLORS[i],
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0,
                  }}>
                    {selected?.label === opt.label ? "✓" : opt.label}
                  </div>
                  <div style={{
                    fontSize: 14,
                    fontWeight: selected?.label === opt.label ? 700 : 400,
                    color: selected?.label === opt.label ? "#fff" : "#333",
                    textAlign: "left",
                  }}>
                    {opt.text}
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={!selected}
              style={{
                ...styles.btn,
                background: selected ? NAVY : "#D0DCE8",
                color: "#fff",
                boxShadow: selected ? `0 4px 0 #0D1F3A` : "none",
                cursor: selected ? "pointer" : "default",
              }}
            >
              {current < questions.length - 1 ? "次の質問へ →" : "診断結果を見る →"}
            </button>
          </div>
        </>
      )}

      {/* RESULT */}
      {screen === "result" && result && (
        <>
          <div style={{ background: NAVY, padding: "16px 20px", textAlign: "center" }}>
            <div style={{ color: GOLD, fontSize: 11, letterSpacing: 2, marginBottom: 4 }}>━━  診断結果  ━━</div>
            <div style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>あなたが抜かしているのは</div>
          </div>

          <div style={{ background: result.bg, padding: "28px 20px 24px", textAlign: "center", borderBottom: `3px solid ${result.color}` }}>
            <div style={{ fontSize: 52, marginBottom: 8 }}>{result.emoji}</div>
            <div style={{ fontSize: 13, color: result.color, fontWeight: 600, marginBottom: 4 }}>あなたの診断結果</div>
            <div style={{ fontSize: 52, fontWeight: 700, color: result.color, lineHeight: 1.1, marginBottom: 8 }}>{result.step}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: NAVY, marginBottom: 4 }}>{result.title}</div>
            <div style={{ width: 60, height: 3, background: GOLD, margin: "0 auto 16px" }} />
            <div style={{ fontSize: 13, color: "#555", lineHeight: 1.7, textAlign: "left", background: "#fff", borderRadius: 10, padding: "14px 16px", marginBottom: 12 }}>
              {result.desc}
            </div>
            <div style={{ fontSize: 13, color: result.color, fontWeight: 600, background: result.bg, borderRadius: 10, padding: "12px 16px", border: `1px solid ${result.color}`, textAlign: "left", lineHeight: 1.6 }}>
              💡 {result.advice}
            </div>
          </div>

          <div style={styles.section}>
            {/* スコアバー */}
            <div style={{ ...styles.card }}>
              <div style={{ fontSize: 12, color: "#999", marginBottom: 8 }}>あなたの診断スコア</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1, background: "#F0F4F8", borderRadius: 4, height: 10, overflow: "hidden" }}>
                  <div style={{ background: result.color, height: 10, width: `${(score / 13) * 100}%`, borderRadius: 4, transition: "width 1s" }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: result.color }}>{score} / 13</div>
              </div>
            </div>

            {/* 3ステップ */}
            <div style={styles.card}>
              <div style={{ fontSize: 13, fontWeight: 700, color: NAVY, marginBottom: 12 }}>正しい順番の3ステップ</div>
              {[
                ["STEP 1", "ゴールを明確にする", "#3A7BC8"],
                ["STEP 2", "期限を決める", "#5A8A6A"],
                ["STEP 3", "正しい順番で進める", GOLD],
              ].map(([s, t, col], i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < 2 ? "0.5px solid #F0F4F8" : "none" }}>
                  <div style={{ background: col, borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{s}</div>
                  <div style={{ fontSize: 13, color: "#333" }}>{t}</div>
                  {result.step === s && <div style={{ marginLeft: "auto", fontSize: 11, background: col, color: "#fff", borderRadius: 10, padding: "2px 8px" }}>← あなた</div>}
                </div>
              ))}
            </div>

            {/* CTA */}
            <div style={{ background: NAVY, borderRadius: 14, padding: "20px", marginBottom: 12, textAlign: "center" }}>
              <div style={{ color: GOLD, fontSize: 11, letterSpacing: 1, marginBottom: 6 }}>＼ LINE登録 無料プレゼント ／</div>
              <div style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginBottom: 10, lineHeight: 1.5 }}>正しい順番スタートセット<br />6点まとめてプレゼントします</div>
              <div style={{ display: "inline-block", background: GOLD, borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: 700, color: "#7A5A00", marginBottom: 12 }}>通常500円の教材3本（1,500円分）も無料！</div>
              <img src="/line-gift-set.jpg" alt="LINE登録 無料プレゼント 正しい順番スタートセット 6点セット 通常500円の教材3本も無料" style={{ width: "100%", borderRadius: 10, marginBottom: 12, display: "block" }} />
              <div style={{ textAlign: "left", color: "#EAF0F8", fontSize: 12.5, lineHeight: 1.9, marginBottom: 14 }}>
                <div>① <b>逆算シート</b>（目標と期限を決める）</div>
                <div>② <b>最初の21日チェックリスト</b>（今日から始める）</div>
                <div>③ <b>基礎代謝 計算ツール</b>（自分の数字を知る）</div>
                <div>④ <b>教材01 全文</b>「痩せたあと、どんな自分になりたいのか」（通常500円）</div>
                <div>⑤ <b>教材02 全文</b>「最初の21日を越えれば、習慣になる」（通常500円）</div>
                <div>⑥ <b>教材04 全文</b>「待っていても、やる気は来ない」（通常500円）</div>
              </div>
              <a
                href={LINE_URL}
                onClick={() => track("line_click", { score, result_step: getStep(score) })}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "block", background: GOLD, borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700, color: "#7A5A00", textDecoration: "none" }}
              >
                LINEで無料プレゼントを受け取る →
              </a>
              <div style={{ color: "#C8D8E8", fontSize: 11, marginTop: 10 }}>友だち追加後、すぐに6点セットが届きます</div>
            </div>

            <div style={{ textAlign: "center", fontSize: 11, color: "#999", marginBottom: 16 }}>
              完全無料・勧誘なし。無料相談（30分）もLINEから申し込めます。
            </div>

            <button
              onClick={handleRestart}
              style={{ ...styles.btn, background: "none", border: "1px solid #D0DCE8", color: "#999" }}
            >
              もう一度診断する
            </button>
          </div>
        </>
      )}
    </div>
  );
}
