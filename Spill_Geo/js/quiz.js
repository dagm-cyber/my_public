/* ─────────────────────────────────────────────────────────
   quiz.js  –  QuizSession class
   ───────────────────────────────────────────────────────── */
class QuizSession {
  constructor(questions) {
    this.questions  = questions;
    this.index      = 0;
    this.score      = 0;
    this.maxScore   = questions.reduce((s, q) => s + q.points, 0);
    this.answers    = [];   // { question, userAnswer, correct }
  }

  get total()           { return this.questions.length; }
  get currentQuestion() { return this.questions[this.index]; }
  get correctCount()    { return this.answers.filter(a => a.correct).length; }
  get progressPct()     { return this.total ? (this.index / this.total) * 100 : 0; }
  get isComplete()      { return this.index >= this.total; }

  /** Check an answer and record it. Returns true if correct. */
  checkAnswer(userAnswer) {
    const q = this.currentQuestion;
    const correct = this._evaluate(q, userAnswer);

    if (correct) this.score += q.points;

    this.answers.push({ question: q, userAnswer, correct });
    return correct;
  }

  advance() {
    this.index++;
  }

  /** Missed questions (for results screen). */
  get missed() {
    return this.answers.filter(a => !a.correct);
  }

  /** Compare form of a typed answer: case, accents, ø/æ, spaces and punctuation ignored. */
  static normalize(str) {
    return String(str || '').toLowerCase()
      .replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/[đð]/g, 'd').replace(/ł/g, 'l')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}]/gu, '');
  }

  // ── Private ────────────────────────────────────────────

  _evaluate(question, userAnswer) {
    if (question.type === 'text') {
      const correct  = QuizSession.normalize(question.correctAnswer);
      const answer   = QuizSession.normalize(userAnswer);
      if (!answer) return false;
      const aliases  = (question.aliases || []).slice();
      // Also accept the Norwegian form and known alternative spellings.
      if (typeof Lang !== 'undefined') aliases.push(...Lang.aliases(question.correctAnswer));
      return answer === correct || aliases.map(QuizSession.normalize).includes(answer);
    }
    // mcq, mcq-image, map
    return userAnswer === question.correctAnswer;
  }
}
