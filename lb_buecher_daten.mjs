import b1 from './buch_1.mjs';
import b2 from './buch_2.mjs';
import b3 from './buch_3.mjs';
import b0a from './buch_11.mjs';
import b0b from './buch_12.mjs';
import b0c from './buch_13.mjs';
import b0d from './buch_14.mjs';
import b0e from './buch_15.mjs';

const buecher = {};
for (const b of [b0a, b0b, b0c, b0d, b0e, b1, b2, b3]) buecher[b.id] = b;
Object.assign(window, { LAUTBUCH_BUECHER: Object.assign( (window).LAUTBUCH_BUECHER || {}, buecher) });
