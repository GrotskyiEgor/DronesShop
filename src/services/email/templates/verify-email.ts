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

export function verifyEmailTemplate(token: string) {
	return {
		subject: "Confirm your email",
		text: `Confirm your email (the link is valid for 30 minutes):\nToken for Postman:\n${token}`,
		html: `
			<h2>Confirm your email</h2>
			<p>The link is valid for 30 minutes.</p>
			<p>Token for Postman:</p>
			<pre>${token}</pre>
		`,
	};
}
