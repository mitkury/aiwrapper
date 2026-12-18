import { gallery } from './gallery';
import { glasshouse } from './garden';
import { harbor } from './harbor';
import { market } from './market';
import { lab } from './lab';

export const spaces = [
	{
		id: 'gallery',
		name: 'Sun Gallery',
		build: gallery,
		question: 'How do the two side walls differ?'
	},
	{
		id: 'glasshouse',
		name: 'Glasshouse',
		build: glasshouse,
		question: 'What grows on either side of the path?'
	},
	{ id: 'harbor', name: 'Harbor', build: harbor, question: 'Which pier am I on?' },
	{ id: 'market', name: 'Night Market', build: market, question: 'What can I order here?' },
	{ id: 'lab', name: 'Orbital Lab', build: lab, question: 'What do you see through the window?' }
];
