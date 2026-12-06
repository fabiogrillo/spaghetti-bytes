// The sitemap must list every story. It used to filter on `published: true`,
// a field the Story schema does not have, so it never listed any article.

const { test } = require('node:test');
const assert = require('node:assert/strict');

const Story = require('../models/Story');
const Goal = require('../models/Goal');
const { generateSitemap } = require('../controllers/sitemapController');

// Stub Model.find(filter).select(...).lean() without touching MongoDB
const stubFind = (Model, docs, seenFilters) => {
    Model.find = (filter = {}) => {
        seenFilters.push(filter);
        return { select: () => ({ lean: async () => docs }) };
    };
};

test('sitemap lists every story without filtering on nonexistent fields', async () => {
    const filters = [];
    stubFind(Story, [
        { _id: 'a1', createdAt: new Date('2026-01-01') },
        { _id: 'b2', createdAt: new Date('2026-02-01') },
    ], filters);
    stubFind(Goal, [], []);

    let body = '';
    const res = { set() {}, send(xml) { body = xml; }, status() { return this; }, json() {} };
    await generateSitemap({}, res);

    assert.deepEqual(filters, [{}]);
    assert.match(body, /\/visualizer\/a1<\/loc>/);
    assert.match(body, /\/visualizer\/b2<\/loc>/);
});
