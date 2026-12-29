import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*";

export default function ScrambleText({ text, className = "" }) {
  const [output, setOutput] = useState(text);

  const runScramble = () => {
    let iteration = 0;
    const interval = setInterval(() => {
      setOutput(
        text
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx < iteration) return text[idx];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(""),
      );

      iteration += 0.6;
      if (iteration >= text.length) {
        clearInterval(interval);
        setOutput(text);
      }
    }, 28);

    return interval;
  };

  useEffect(() => {
    const id = runScramble();
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span className={className} onMouseEnter={runScramble}>
      {output}
    </span>
  );
}
