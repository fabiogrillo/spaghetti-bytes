// Story preview escaping and removed endpoints. Models are stubbed: no MongoDB.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

const Story = require('../models/Story');
const storyRoutes = require('../routes/storyRoute');
const { escapeHtml } = require('../controllers/storyController');

test('escapeHtml neutralizes markup and attribute breakouts', () => {
    assert.equal(escapeHtml(`<script>"x" & 'y'</script>`),
        '&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;');
    assert.equal(escapeHtml(undefined), '');
});

test('story routes', async (t) => {
    const app = express();
    app.use(express.json());
    app.use('/api/stories', storyRoutes);
    const server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api/stories`;
    t.after(() => server.close());

    await t.test('preview escapes title, summary and tags', async () => {
        Story.findById = () => ({
            lean: async () => ({
                _id: 'abcabcabcabcabcabcabcabc',
                title: '</title><script>alert(1)</script>',
                summary: '" onmouseover="alert(2)',
                tags: ['<img src=x onerror=alert(3)>'],
                content: '<p>Body</p>',
                createdAt: new Date('2026-01-01'),
            }),
        });

        // Ids must look like Mongo ObjectIds; anything else is a 404
        const res = await fetch(`${base}/abcabcabcabcabcabcabcabc/preview`);
        const html = await res.text();

        assert.equal(res.status, 200);
        assert.doesNotMatch(html, /<script>alert\(1\)/);
        assert.doesNotMatch(html, /<img src=x/);
        assert.match(html, /<title>&lt;\/title&gt;&lt;script&gt;/);
        assert.match(html, /content="&quot; onmouseover=&quot;alert\(2\)"/);
        // Story content is editor HTML and is rendered as-is on purpose
        assert.match(html, /<p>Body<\/p>/);
    });

    await t.test('anonymous like endpoint no longer exists', async () => {
        const res = await fetch(`${base}/abc/like`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'add' }),
        });
        assert.equal(res.status, 404);
    });

    await t.test('list omits content and returns reading time', async () => {
        let pipeline;
        Story.aggregate = async (p) => {
            pipeline = p;
            return [{ _id: 'abc', title: 'T', summary: 'S', tags: ['x'], readingTime: 3 }];
        };
        Story.countDocuments = async () => 1;

        const res = await fetch(`${base}?page=2&limit=5`);
        const body = await res.json();

        assert.equal(res.status, 200);
        const project = pipeline.find((stage) => stage.$project).$project;
        assert.equal(project.content, undefined);
        assert.ok(project.readingTime);
        assert.deepEqual(pipeline.find((stage) => stage.$skip), { $skip: 5 });
        assert.deepEqual(pipeline.find((stage) => stage.$limit), { $limit: 5 });
        assert.equal(body.stories[0].readingTime, 3);
        assert.deepEqual(body.pagination, { page: 2, limit: 5, total: 1, pages: 1 });
    });
});
