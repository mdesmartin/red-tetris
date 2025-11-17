import '@testing-library/jest-dom';

// jsdom/node may not provide TextEncoder/TextDecoder in some Node versions used by CI
// Provide a small polyfill using Node's util implementation so libraries like
// react-router (which reference TextEncoder) work in tests.
const util = require('util');
if (typeof (global as any).TextEncoder === 'undefined') {
	(global as any).TextEncoder = util.TextEncoder;
}
if (typeof (global as any).TextDecoder === 'undefined') {
	(global as any).TextDecoder = util.TextDecoder;
}
