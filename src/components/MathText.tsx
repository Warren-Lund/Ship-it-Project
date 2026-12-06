import katex from "katex";
import { Fragment } from "react";
import { splitMath } from "@/lib/math-text";

/** Shows text with any maths in it typeset large, with real mathematical symbols. */
export function MathText({ text }: { text: string }) {
  return (
    <>
      {splitMath(text).map((part, i) =>
        part.kind === "text" ? (
          <Fragment key={i}>{part.value}</Fragment>
        ) : (
          <span
            key={i}
            className={part.block ? "math-block" : "math-inline"}
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(part.block ? part.value : `\\displaystyle ${part.value}`, {
                displayMode: part.block,
                throwOnError: false,
                output: "htmlAndMathml",
              }),
            }}
          />
        ),
      )}
    </>
  );
}
