import katex from "katex";
import "katex/dist/katex.min.css";

/** Typeset a LaTeX expression (rendered on the server, so no layout shift). */
export default function Equation({
  tex,
  display = true,
  className = "",
}: {
  tex: string;
  display?: boolean;
  className?: string;
}) {
  const html = katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    output: "html",
  });
  return (
    <div
      className={`${display ? "overflow-x-auto" : ""} text-white ${className}`}
      // KaTeX output for our own, fixed strings
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
