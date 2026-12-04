import { hrefFor, scrollToSection } from '../nav';

// A link to a section that scrolls smoothly. Ctrl-click and similar still open it in a new tab.
export default function SectionLink({ id, onClick, children, ...props }) {
	const onLinkClick = (e) => {
		onClick?.(e);
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		scrollToSection(id);
	};

	return (
		<a href={hrefFor(id)} onClick={onLinkClick} {...props}>
			{children}
		</a>
	);
}
