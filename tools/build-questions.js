// 問題CSV → riddle/questions.json への変換ロジック（tools/build.html と node の両方から使う）
//
// CSV の形式（UTF-8、BOM付きでも可）
//   1行目: 合計問題数n, 選択問題数p, (未使用), 制作者名
//   2 ~ 1+p行目: 問題番号, 選択肢A, 選択肢B, ...
//   2+p ~ 1+p+n行目: 得点, 正解, 別解A, 別解B, ...
//
// 正解は「ひと目では読めない形」にして key に入れる（暗号ではないので、本気で調べれば読める）
(function (root) {
    const OBFUSCATION_KEY = 'Nazotoki-AtoZ';

    const parseCSV = (text) => {
        const src = text.replace(/^﻿/, '');
        const rows = [];
        let row = [], cell = '', inQuotes = false;
        for (let i = 0; i < src.length; i++) {
            const c = src[i];
            if (inQuotes) {
                if (c === '"') {
                    if (src[i + 1] === '"') { cell += '"'; i++; } else inQuotes = false;
                } else cell += c;
            } else if (c === '"') inQuotes = true;
            else if (c === ',') { row.push(cell); cell = ''; }
            else if (c === '\n' || c === '\r') {
                if (c === '\r' && src[i + 1] === '\n') i++;
                row.push(cell); rows.push(row); row = []; cell = '';
            } else cell += c;
        }
        row.push(cell); rows.push(row);
        return rows.map(r => r.map(c => c.trim())).filter(r => r.some(c => c !== ''));
    };

    const utf8Encode = (s) => (typeof TextEncoder !== 'undefined')
        ? new TextEncoder().encode(s)
        : Uint8Array.from(Buffer.from(s, 'utf8'));
    const toBase64 = (bytes) => {
        if (typeof btoa !== 'undefined') {
            let bin = '';
            bytes.forEach(b => { bin += String.fromCharCode(b); });
            return btoa(bin);
        }
        return Buffer.from(bytes).toString('base64');
    };

    const obfuscate = (obj) => {
        const data = utf8Encode(JSON.stringify(obj));
        const key = utf8Encode(OBFUSCATION_KEY);
        const out = data.map((b, i) => b ^ key[i % key.length] ^ (i * 31 & 0xff));
        return toBase64(out);
    };

    const buildQuestions = (csvText) => {
        const rows = parseCSV(csvText);
        if (rows.length < 1) throw new Error('CSVが空です');
        const total = parseInt(rows[0][0], 10) || 0;
        const selCount = parseInt(rows[0][1], 10) || 0;
        const creator = rows[0][3] || '';

        const options = {};
        for (let i = 1; i <= selCount && i < rows.length; i++) {
            const qId = parseInt(rows[i][0], 10);
            if (isNaN(qId)) throw new Error(`${i + 1}行目: 選択肢の行の問題番号が読めません`);
            options[qId] = rows[i].slice(1).filter(v => v !== '');
        }

        const questions = [];
        const answers = {};
        for (let i = 0; i < total; i++) {
            const cols = rows[selCount + 1 + i];
            if (!cols) throw new Error(`解答の行が足りません（${total}問中${i}問分しかありません）`);
            const id = i + 1;
            const list = cols.slice(1).filter(v => v !== '');
            if (list.length === 0) throw new Error(`問題${id}の正解が空です`);
            questions.push({
                id,
                points: parseInt(cols[0], 10) || 0,
                type: options[id] ? 'choice' : 'text',
                options: options[id] || [],
            });
            answers[id] = list;
        }
        if (questions.length === 0) throw new Error('問題が1問もありません');
        return { version: 1, count: questions.length, creator, questions, key: obfuscate(answers) };
    };

    const api = { parseCSV, buildQuestions, OBFUSCATION_KEY };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.AtoZBuild = api;
})(typeof window !== 'undefined' ? window : globalThis);
