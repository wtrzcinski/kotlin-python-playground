(function embedEditors(script, heightMessage) {
	const { selector = "pre.kopy", theme } = script.dataset;
	const embed = (code, block) => {
		const parameters = new URLSearchParams({ source: code.textContent.trimEnd() });
		const language = block.closest("[lang]")?.lang;
		if (language) parameters.set("lang", language);
		if (theme) parameters.set("theme", theme);
		const frame = document.createElement("iframe");
		frame.src = new URL(`embed.html#${parameters.toString()}`, script.src).href;
		frame.title = "Python";
		frame.allow = "cross-origin-isolated";
		Object.assign(frame.style, {
			display: "block",
			width: "100%",
			height: "0",
			border: "0"
		});
		addEventListener("message", ({ source, data }) => {
			if (source === frame.contentWindow && data?.type === heightMessage && typeof data.height === "number") {
				if (block.style.display !== "none") {
					frame.style.margin = getComputedStyle(block).margin;
					block.style.display = "none";
				}
				frame.style.height = `${String(data.height)}px`;
			}
		});
		block.after(frame);
	};
	const start = () => {
		const blocks = /* @__PURE__ */ new Map();
		const observer = new IntersectionObserver((entries) => {
			for (const { isIntersecting, target } of entries) {
				const code = blocks.get(target);
				if (isIntersecting && code !== void 0) {
					observer.unobserve(target);
					embed(code, target);
				}
			}
		}, { rootMargin: "500px" });
		for (const code of document.querySelectorAll(selector)) {
			const block = code.closest("pre") ?? code;
			blocks.set(block, code);
			observer.observe(block);
		}
	};
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
	else start();
})(document.currentScript, "kopy-embed-height");