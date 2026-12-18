// export function verifyEmailTemplate(link: string, token: string) {
// 	return {
// 		subject: "Confirm your email",
// 		text: `Confirm your email (the link is valid for 30 minutes):\n${link}\n\nToken for Postman:\n${token}`,
// 		html: `
// 			<h2>Confirm your email</h2>
// 			<p><a href="${link}">Confirm registration</a></p>
// 			<p>The link is valid for 30 minutes.</p>
// 			<p>Token for Postman:</p>
// 			<pre>${token}</pre>
// 		`,
// 	};
// }

export interface VerifyEmailTemplateParams {
	firstName: string;
	link: string;
	token: string;
	ttlMinutes: number;
}

const escapeHtml = (value: string) =>
	value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function verifyEmailTemplate({ firstName, link, token, ttlMinutes }: VerifyEmailTemplateParams) {
	return {
		subject: "Confirm your email",
		text: `Hello, ${firstName}!\nConfirm your email (valid for ${ttlMinutes} minutes):\n${link}\n\nToken for Postman:\n${token}`,
		html: `
			<h2>Confirm your email</h2>
			<p>Hello, ${escapeHtml(firstName)}!</p>
			<p><a href="${link}">Confirm registration</a></p>
			<p>The link is valid for ${ttlMinutes} minutes.</p>
			<p>Token for Postman:</p>
			<pre>${token}</pre>
		`,
	};
}