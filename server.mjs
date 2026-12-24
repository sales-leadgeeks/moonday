// Keep the supported production shape private by default. adapter-node reads
// HOST and PORT from process.env when the generated server starts; operators
// can still make an intentional deployment decision by setting them explicitly.
process.env.HOST ||= '127.0.0.1';
process.env.PORT ||= '3000';
// The adapter's default of 512 KB would reject the images, video and audio that the chat and
// transcription routes accept. Those routes enforce their own, smaller limits.
process.env.BODY_SIZE_LIMIT ||= '13M';

if (
	process.env.APP_ENV === 'staging' &&
	(process.env.HOST !== '127.0.0.1' || process.env.NODE_ENV !== 'production')
) {
	throw new Error('Staging must use NODE_ENV=production and bind to 127.0.0.1.');
}

await import('./build/index.js');
