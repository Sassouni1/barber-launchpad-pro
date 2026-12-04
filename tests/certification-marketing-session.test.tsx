import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  MARKETING_STRATEGY_SESSION_URL,
  MarketingStrategySessionLink,
} from '../src/components/certification/MarketingStrategySessionLink';

describe('certification Marketing Strategy Session link', () => {
  it('stays hidden while certification is pending', () => {
    assert.equal(renderToStaticMarkup(<MarketingStrategySessionLink certificationId={null} />), '');
    assert.equal(renderToStaticMarkup(<MarketingStrategySessionLink />), '');
  });

  it('uses the active HighLevel calendar only after certification is earned', () => {
    const markup = renderToStaticMarkup(
      <MarketingStrategySessionLink certificationId="earned-certification-id" />,
    );

    assert.equal(
      MARKETING_STRATEGY_SESSION_URL,
      'https://api.leadconnectorhq.com/widget/booking/0NUwxgC6QeUBEr2Muwbo',
    );
    assert.match(markup, /Book your Marketing Strategy Session/);
    assert.ok(markup.includes(`href="${MARKETING_STRATEGY_SESSION_URL}"`));
    assert.ok(markup.includes('target="_blank"'));
    assert.ok(markup.includes('rel="noopener noreferrer"'));
  });
});
