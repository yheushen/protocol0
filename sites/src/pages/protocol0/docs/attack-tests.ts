// protocol0.org documentation: The 15 attack tests. A short page that points to the tests page.
// Its words say how many tests run today (the number of attack files), so they stay true when test 15 arrives.
import { code } from '../../../lib/html.ts';
import { attackCount } from '../../../lib/protocol.ts';
import { docsPage, stepSections } from '../../../lib/docs.ts';
import { attackTests as W } from '../../../words/protocol0.ts';

const n = attackCount();

export default docsPage({
  id: 'attack-tests',
  edit: '/edit/main/sites/src/pages/protocol0/docs/attack-tests.ts',
  words: { description: W.description(n), lead: W.lead(n) },
  sections: stepSections(W.steps(n), (i) =>
    i === 0 ? `<p class="docs-link"><a href="/tests/">${W.linkText}</a></p>` : code('pnpm attack', { lang: 'sh' }),
  ),
});
