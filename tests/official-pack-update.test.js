const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadPack(relativePath, dataKey) {
	const source = fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8');
	const context = {window: {}};
	vm.runInNewContext(source, context, {filename: relativePath});
	const data = context.window._packData[dataKey];
	return {
		name: data.name,
		cards: Array.from(data.cards, (card) => ({...card}))
	};
}

function getRegistries() {
	const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
	const officialStart = appSource.indexOf('var PACK_REGISTRY');
	const sdfStart = appSource.indexOf('var SDF_PACK_REGISTRY');
	const yfStart = appSource.indexOf('var YF_PACK_REGISTRY');
	const modesStart = appSource.indexOf('var APP_PACK_MODES');
	return {
		official: appSource.slice(officialStart, sdfStart),
		sdf: appSource.slice(sdfStart, yfStart),
		yf: appSource.slice(yfStart, modesStart)
	};
}

test('official intelligent school pack contains the confirmed cards', () => {
	assert.deepEqual(loadPack('resource/data/pack13.js', 'pack13'), {
		name: '智能学派',
		cards: [
			{id: '低垂果实', race: 'Terran', level: 1, number: 2, value: 225},
			{id: '重复劳作', race: 'Neutral', level: 2, number: 6, value: 450},
			{id: '模型训练', race: 'Protess', level: 3, number: 1, value: 800},
			{id: '子代理', race: 'Zerg', level: 4, number: 7, value: 1600}
		]
	});
});

test('official registry replaces reloaded with intelligent school', () => {
	const registries = getRegistries();
	assert.match(registries.official, /key:\s*'pack13',\s*name:\s*'智能学派',\s*file:\s*'resource\/data\/pack13\.js'/);
	assert.doesNotMatch(registries.official, /key:\s*'pack5',\s*name:\s*'重装上阵'/);
	assert.doesNotMatch(registries.sdf, /pack13|智能学派/);
	assert.doesNotMatch(registries.yf, /pack13|智能学派/);
});

test('official differential thinking uses the level-two copy center', () => {
	const cards = loadPack('resource/data/pack7.js', 'pack7').cards;
	assert.equal(cards.some((card) => card.id === '焦土策略'), false);
	assert.deepEqual(
		cards.find((card) => card.id === '复制中心'),
		{id: '复制中心', race: 'Terran', level: 2, number: 5, value: 1150}
	);
});

test('official Reset and Decide uses the updated stats', () => {
	const cards = loadPack('resource/data/pack12.js', 'pack12').cards;
	assert.deepEqual(
		cards.find((card) => card.id === '重置与决定'),
		{id: '重置与决定', race: 'Protess', level: 4, number: 6, value: 1350}
	);
});

test('YF and SDF differential thinking data stays unchanged', () => {
	const yfCards = loadPack('resource/yf/pack7_yf.js', 'pack7').cards;
	const sdfCards = loadPack('resource/sdf/pack5_sdf.js', 'pack5_sdf').cards;
	const expected = {id: '焦土策略', race: 'Terran', level: 2, number: 9, value: 1000};
	assert.deepEqual(yfCards.find((card) => card.id === '焦土策略'), expected);
	assert.deepEqual(sdfCards.find((card) => card.id === '焦土策略'), expected);
});
