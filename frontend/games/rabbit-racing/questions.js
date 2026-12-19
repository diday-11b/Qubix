/* Adapts authorized saved sets to the unchanged thirty-question race contract. */
(function (global) {
  'use strict';
  function adapt(set) {
    if (!set || !Array.isArray(set.questions) || set.questions.length !== 30)
      throw Error('Rabbit Racing needs exactly 30 questions. Choose a 30-question set or local math practice.');
    return Object.freeze(set.questions.map((q, index) => {
      const choices = q?.choices;
      if (!q || typeof q.prompt !== 'string' || !q.prompt.trim() || !Array.isArray(choices) || choices.length !== 4 ||
          choices.some(c => !c || typeof c.id !== 'string' || typeof c.text !== 'string' || !c.text.trim()) ||
          new Set(choices.map(c => c.id)).size !== 4 ||
          new Set(choices.map(c => c.text.trim())).size !== 4 ||
          !choices.some(c => c.id === q.correct_choice_id))
        throw Error('Question ' + (index + 1) + ' needs a prompt, four distinct answers and one correct answer.');
      if (q.image_path || q.audio_path)
        throw Error('This race supports text questions. Choose a text-only set; attached media will not be silently skipped.');
      return Object.freeze({ id: q.id, prompt: q.prompt.trim(), instructions: q.instructions || '',
        explanation: q.explanation || '', options: Object.freeze(choices.map(c => c.text.trim())),
        answer: choices.find(c => c.id === q.correct_choice_id).text.trim() });
    }));
  }
  async function load(api, selection) {
    let id = selection.id;
    if (!id) {
      const result = await api.listQuestionSets();
      if (!result.authenticated) throw Error('Sign in to load this saved set, or choose local math practice.');
      const matches = result.sets.filter(s => s.title === selection.name);
      if (matches.length !== 1) throw Error('This selection is a library summary, not a unique saved question set. Choose local math practice or open a saved set by its ID.');
      id = matches[0].id;
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
      throw Error('The saved question-set ID is invalid.');
    const set = await api.getQuestionSet(id);
    if (!set) throw Error('This question set is unavailable for your account.');
    return Object.freeze({ title: set.title, language: set.language === 'km' ? 'km' : 'en', questions: adapt(set) });
  }
  global.RabbitRaceQuestions = Object.freeze({ adapt, load });
  if (typeof module !== 'undefined') module.exports = global.RabbitRaceQuestions;
})(typeof window !== 'undefined' ? window : globalThis);
