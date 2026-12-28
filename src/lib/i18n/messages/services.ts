import { messages } from '../define';

/** Who answers: shown in the settings and next to a conversation. */
export const services = messages({
	strengthDeepseek: { en: 'Fast and reflective', id: 'Cepat dan reflektif' },
	strengthClaude: { en: 'Deep reasoning', id: 'Berpikir mendalam' },
	strengthGroq: { en: 'Answers quickest', id: 'Menjawab paling cepat' },
	strengthKiwi: { en: 'Text, photos and videos', id: 'Teks, foto, dan video' },
	strengthOllama: { en: 'On your own machine', id: 'Di mesinmu sendiri' },
	answersFromNowOn: {
		en: (service: string) => `${service} answers from now on.`,
		id: (service) => `Mulai sekarang ${service} yang menjawab.`
	},
	whoAnswers: { en: 'Who answers', id: 'Siapa yang menjawab' },
	localModelBefore: {
		en: 'MOONDAY stays on this machine and your own network. Your model is',
		id: 'MOONDAY tetap di mesin ini dan jaringanmu sendiri. Modelmu adalah'
	},
	localModelAfter: {
		en: ', and nothing is sent to an online service.',
		id: ', dan tidak ada yang dikirim ke layanan online.'
	},
	noServiceBefore: {
		en: 'No AI service is set up yet, so MOONDAY cannot answer. Add a key, or a local model, to the',
		id: 'Belum ada layanan AI yang disiapkan, jadi MOONDAY tidak bisa menjawab. Tambahkan kunci, atau model lokal, ke berkas'
	},
	noServiceAfter: { en: 'file and start it again.', id: 'lalu nyalakan lagi.' },
	localModelGone: {
		en: 'You chose your local model, and it is not set up here any more. MOONDAY does not answer until you choose somebody.',
		id: 'Kamu memilih model lokalmu, dan model itu sudah tidak disiapkan di sini. MOONDAY tidak menjawab sampai kamu memilih yang lain.'
	},
	readsAlong: {
		en: (services: string) =>
			`Your messages also go to ${services}: to name their mood, to notice danger, and for titles, memories and recaps.`,
		id: (services) =>
			`Pesanmu juga dikirim ke ${services}: untuk mengenali suasana hati dan bahaya, serta untuk judul, ingatan, dan rangkuman.`
	},
	readsTheConversation: {
		en: 'Whoever you choose also reads the recent part of a conversation, no matter who answered before, and writes the reflections. The choice counts in this browser. A conversation that was meant for Ollama stays with it until you choose somebody else in that conversation.',
		id: 'Siapa pun yang kamu pilih juga membaca bagian terbaru percakapan, siapa pun yang menjawab sebelumnya, dan menulis renungannya. Pilihan ini berlaku di browser ini. Percakapan yang ditujukan untuk Ollama tetap bersamanya sampai kamu memilih yang lain di percakapan itu.'
	}
});
