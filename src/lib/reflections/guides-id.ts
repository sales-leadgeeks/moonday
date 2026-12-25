import type { Guide } from './guides';

export const GUIDES_ID: readonly Guide[] = [
	{
		kind: 'feeling',
		title: 'Mengurai perasaan',
		purpose: 'Saat ada sesuatu yang terasa dan belum punya nama.',
		steps: [
			{
				question: 'Apa yang terjadi, atau apa yang kamu rasakan sekarang?',
				hint: 'Satu kalimat sudah cukup. Tidak harus cerita lengkapnya.'
			},
			{
				question: 'Di mana kamu merasakannya?',
				hint: 'Di tubuhmu, di pikiranmu, di hal yang ingin kamu lakukan.'
			},
			{
				question: 'Kalau perasaan itu punya nama, apa namanya?',
				hint: 'Boleh lebih dari satu. “Aku tidak yakin” juga boleh.'
			},
			{
				question: 'Apa yang mungkin ingin disampaikan perasaan ini kepadamu?',
				hint: 'Mungkin bahwa sesuatu penting bagimu, atau bahwa sesuatu sudah terlalu banyak.'
			},
			{
				question: 'Apa satu hal baik yang bisa kamu lakukan setelah ini?',
				hint: 'Sekecil apa pun. Segelas air pun terhitung.'
			}
		],
		closing: 'Perasaan yang punya nama sering kali sedikit lebih mudah dibawa.'
	},
	{
		kind: 'reframe',
		title: 'Melihat dari sisi lain',
		purpose: 'Saat satu pikiran terus kembali dan tidak memberi ruang bagi yang lain.',
		steps: [
			{
				question: 'Pikiran apa yang terus kembali?',
				hint: 'Tuliskan persis seperti bunyinya di kepalamu.'
			},
			{
				question: 'Apa yang mendukungnya?',
				notInDanger: true,
				hint: 'Hanya yang kamu tahu, bukan yang kamu takutkan.'
			},
			{
				question: 'Apa yang membantahnya, atau apa yang belum disebutnya?',
				hint: 'Sesuatu yang dulu berjalan berbeda, atau yang akan ditambahkan orang lain.'
			},
			{
				question: 'Apa yang akan kamu katakan kepada teman yang berpikir begini?',
				hint: 'Kita sering lebih adil kepada teman daripada kepada diri sendiri.'
			},
			{
				question: 'Bagaimana kamu bisa mengatakannya sekarang, supaya adil dan tetap benar?',
				hint: 'Tidak harus terdengar ceria.'
			}
		],
		closing: 'Pikiran yang pertama mungkin kembali. Sekarang ia tidak sendirian.'
	},
	{
		kind: 'conversation',
		title: 'Menyiapkan percakapan yang sulit',
		purpose: 'Saat ada yang perlu dikatakan dan kamu ingin menemukan kata-katanya dulu.',
		steps: [
			{
				question: 'Dengan siapa, dan tentang apa?',
				hint: 'Satu topik saja. Yang lain bisa menunggu.'
			},
			{
				question: 'Apa yang sebaiknya mereka pahami, dalam satu kalimat?',
				notInDanger: true,
				hint: 'Bagian yang akan kamu sesali kalau tidak terucap.'
			},
			{
				question: 'Apa yang sudah cukup untuk saat ini?',
				notInDanger: true,
				hint: 'Tidak semuanya harus selesai dalam satu percakapan.'
			},
			{
				question: 'Bagaimana rasanya dari sisi mereka?',
				notInDanger: true,
				hint: 'Menebak saja tidak apa-apa. Kamu bisa bertanya kepada mereka.'
			},
			{
				question: 'Apa kalimat pertamamu?',
				notInDanger: true,
				hint: '“Aku memperhatikan…”, “Aku ingin…” atau “Tidak mudah bagiku mengatakan ini…”'
			},
			{
				question: 'Apa yang akan kamu lakukan kalau rasanya terlalu berat?',
				hint: '“Kita lanjutkan besok saja” adalah kalimat yang utuh. Kalau kamu mungkin tidak aman bersama mereka, bicaralah dulu dengan orang yang kamu percaya.',
				inDanger: {
					question: 'Dengan siapa kamu bisa bicara lebih dulu, atau sebagai gantinya?',
					hint: 'Orang yang kamu percaya, atau salah satu nomor di sini. Kalau kamu mungkin tidak aman bersama mereka, percakapan itu tidak harus terjadi.'
				}
			}
		],
		closing: 'Kamu sudah punya kalimat pertama. Sisanya boleh datang pada waktunya.'
	},
	{
		kind: 'gratitude',
		title: 'Tiga hal baik',
		purpose: 'Untuk hari yang ada isinya, dan untuk hari yang rasanya kosong.',
		steps: [
			{
				question: 'Apa yang baik hari ini, sekecil apa pun?',
				hint: 'Cahaya, sebuah lagu, kursi di tempat yang pas. Di hari yang berat, “sudah berlalu” pun terhitung.'
			},
			{
				question: 'Siapa yang membuat sesuatu sedikit lebih mudah?',
				hint: 'Boleh orang asing, atau seekor kucing.'
			},
			{
				question: 'Apa yang kamu lakukan dan kamu syukuri?',
				hint: 'Termasuk yang tidak jadi kamu lakukan.'
			}
		],
		closing: 'Ini tidak menghapus yang berat. Ini berdiri di sampingnya.'
	},
	{
		kind: 'evening',
		title: 'Melepas hari ini',
		purpose: 'Saat kepalamu masih berputar padahal harinya sudah selesai.',
		steps: [
			{
				question: 'Apa yang masih berputar di kepalamu?',
				hint: 'Tuliskan begitu saja. Tidak harus berurutan.'
			},
			{
				question: 'Mana yang bisa menunggu sampai besok?',
				notInDanger: true,
				hint: 'Catat langkah pertamanya, supaya kamu tidak perlu memegangnya malam ini.'
			},
			{
				question: 'Kapan ada saat yang baik, atau yang bisa kamu lalui?',
				hint: 'Satu saja cukup.'
			},
			{
				question: 'Apa yang bisa membantumu beristirahat sekarang?',
				hint: 'Kamar yang lebih gelap, napas yang lebih pelan, menaruh ponsel setelah ini.'
			}
		],
		closing: 'Itulah hari ini. Hari ini boleh selesai.'
	}
];
