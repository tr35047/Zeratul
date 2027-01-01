const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const stylesCss = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
const updateModalStart = indexHtml.indexOf('<div id="updateModal"');
const updateModalEnd = indexHtml.indexOf('<div id="benefitModal"', updateModalStart);

assert.ok(updateModalStart >= 0, 'missing update modal');
assert.ok(updateModalEnd > updateModalStart, 'missing update modal boundary');

const updateModalHtml = indexHtml.slice(updateModalStart, updateModalEnd);

test('update modal shows only the current hero notice', () => {
	const messages = Array.from(
		updateModalHtml.matchAll(/<span class="info-tips[^"]*">([^<]+)<\/span>/g),
		(match) => match[1]
	);
	assert.deepEqual(messages, ['无脑毒爆必然扫荡 真别玩这英雄了']);
	assert.match(updateModalHtml, /class="info-tips update-warning"/);
	assert.match(stylesCss, /\.update-warning\s*{[^}]*color:\s*#ff6b6b;/s);
});
